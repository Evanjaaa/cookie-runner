// src/town/online.js
// ─────────────────────────────────────────────────────────────
// ห้องออนไลน์ปราสาทแมวเหมียว — ฝั่งเกม (เซิร์ฟเวอร์อยู่ที่ realtime/ · Cloudflare Durable Object)
//
//   เข้าปราสาท = ต่อห้อง castle-1 (เต็ม 20 ตัว → castle-2 …) · ออกจากปราสาท = ตัดสาย
//   ที่อยู่เซิร์ฟเวอร์: VITE_CASTLE_WS (เช่น wss://meowzing-castle.<ชื่อ>.workers.dev)
//     ไม่ตั้ง = ตอนพัฒนา (vite dev) ต่อ ws://<เครื่องนี้>:8787 (cd realtime && npm run dev) · เว็บจริงไม่ตั้ง = ปิดออนไลน์ เล่นคนเดียวเหมือนเดิม
//   สายหลุด = ต่อใหม่เอง (รอนานขึ้นทีละเท่า ไม่เกิน 15 วิ) · ส่ง "ping" ทุก 25 วิ กันสายเงียบโดนตัด
//
// ไฟล์นี้แค่รับ-ส่งข้อความ — การเดินของแมวตัวอื่น/การวาดอยู่ใน main.js (หัวข้อ "ออนไลน์ในปราสาท")
// ─────────────────────────────────────────────────────────────
import { accessToken } from '../net/cloud.js';
import { toWire, fromWire } from './wire.js';

const BASE = (import.meta.env.VITE_CASTLE_WS || (import.meta.env.DEV ? `ws://${location.hostname}:8787` : '')).replace(/\/+$/, '');
/** เปิดระบบออนไลน์ได้ไหม (มีที่อยู่เซิร์ฟเวอร์) */
export const onlineReady = !!BASE;

let ws = null, want = false, room = 1, backoff = 1000, retry = null, ping = null;
// ห้องส่วนตัว: town.html?room=1234 (สร้าง/กรอกรหัสจากหน้าเลือกห้องในหน้าแรก) · ไม่มี = ห้องสุ่ม (ห้องสาธารณะ castle-1 …)
let code = /^\d{4}$/.test(new URLSearchParams(location.search).get('room') || '') ? new URLSearchParams(location.search).get('room') : '';
/** รหัสห้องส่วนตัวที่อยู่ ('' = ห้องสุ่ม) */
export const onlineRoom = () => code;
let myId = null;
let me = { m: 0, name: '', u: '' };   // ห้องบอกว่าเราเป็นใคร: m = 1 สมาชิก (ผูกอีเมล · พิมพ์คุยได้) · 0 ผู้มาเยือน
let hello = () => ({});
let on = { reset() {}, join() {}, state() {}, look() {}, leave() {}, nosit() {}, say() {}, sayno() {}, room() {}, lamp() {}, full() {}, cafe() {}, cafeno() {}, picnic() {}, picnicno() {} };

/**
 * ตัวรับเหตุการณ์จาก main.js: reset() · join(p, isNew) · state(id, st) · look(id, look) · leave(id) · nosit({ w, sit, x })
 * say(m) · sayno(why) · room({ lamp }) ของในห้องตอนเพิ่งเข้า · lamp({ on, id }) มีคนกดโคมไฟ
 * isNew = เพิ่งเข้าปราสาทตอนนี้ (ไม่ใช่คนที่อยู่ก่อนเราเข้า) → ออร่าเข้าห้อง
 */
export function onlineHandlers(h) { on = { ...on, ...h }; }
/** ต่อห้องแล้วหรือยัง (ได้ welcome แล้ว) */
export const online = () => !!myId;
/** เราเป็นสมาชิกที่ห้องตรวจแล้วไหม (ผูกอีเมล) — ผู้มาเยือนเดินเล่น/ทำท่าได้ แต่พิมพ์คุยไม่ได้ (ผู้ใช้ 8 พ.ย.) */
export const onlineMember = () => !!(myId && me.m);
/** รหัสเราในห้อง + ชื่อ/รหัสผู้เล่นที่ห้องยืนยัน (ใช้กับฟองแชตของตัวเอง) */
export const onlineMe = () => (myId ? { id: myId, ...me } : null);

// ── เมืองออนไลน์ (ลานอาหารนั่งสองคน · 22 ธ.ค. 2026) ──
// ถามเซิร์ฟเวอร์ครั้งเดียวว่ารู้จักเมืองไหม (/caps) — เซิร์ฟเวอร์รุ่นเก่า/ติดต่อไม่ได้ = เมืองเล่นคนเดียวเหมือนเดิม
let caps = null;
export function townRoom() {
  if (!onlineReady) return false;
  if (caps === null) {
    caps = {};
    fetch(BASE.replace(/^ws/, 'http') + '/caps', { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : {})).then((c) => { caps = c || {}; }).catch(() => {});
  }
  return caps.town === 1;
}
// รหัสลับของแท็บนี้: สายหลุดแล้วต่อใหม่ ห้องจะคืนที่นั่ง + อาหารบนโต๊ะให้ (ส่งให้ห้องเท่านั้น คนอื่นไม่เห็น)
const cid = (() => { try { return crypto.randomUUID(); } catch { return ''; } })();

/** เข้าปราสาท — hi() คืนข้อมูลตัวเรา (ชื่อ ตัว ชุด สถานะ) ตอนต่อสาย/ต่อใหม่ทุกครั้ง */
export function joinCastle(hi) {
  if (!onlineReady) return;
  hello = hi;
  if (want) return;
  want = true;
  connect();
}
/** ออกจากปราสาท — ตัดสาย ไม่ต่อใหม่ */
export function leaveCastle() {
  if (!want) return;
  want = false;
  clearTimeout(retry);
  const s = ws;
  ws = null;
  if (s) { s.onclose = null; try { s.close(1000, 'bye'); } catch { /* ปิดอยู่แล้ว */ } }
  drop();
}
function drop() {
  clearInterval(ping);
  me = { m: 0, name: '', u: '' };
  if (myId) { myId = null; on.reset(); }
}
function connect() {
  if (!want) return;
  let s;
  try { s = new WebSocket(`${BASE}/castle?room=${code ? 'r-' + code : 'castle-' + room}`); } catch { schedule(); return; }
  ws = s;
  s.onopen = async () => {
    backoff = 1000;
    // ตั๋วล็อกอิน (ถ้ามี) ให้ห้องตรวจกับ Supabase เอง — ห้องไม่เชื่อชื่อ/สถานะสมาชิกจากเครื่องเรา
    const tk = await accessToken().catch(() => null);
    if (s.readyState !== 1 || ws !== s) return;
    s.send(JSON.stringify({ t: 'hi', ...toWire(hello()), tk, cid }));
    clearInterval(ping);
    ping = setInterval(() => { if (s.readyState === 1) s.send('ping'); }, 25000);
  };
  s.onmessage = (e) => {
    if (e.data === 'pong') return;
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    if (m.t === 'full') {   // ห้องเต็ม (เซิร์ฟเวอร์ปิดสายให้เอง)
      if (code) { on.full(code); code = ''; }   // ห้องส่วนตัวเต็ม → บอกผู้เล่น แล้วไปห้องสุ่มแทน
      else room = (room % 9) + 1;               // ห้องสุ่มเต็ม → ลองห้องถัดไป
      backoff = 200;
      return;
    }
    if (m.t === 'welcome') {
      myId = m.id; me = { m: m.me?.m ? 1 : 0, name: m.me?.name || '', u: m.me?.u || '' };
      on.reset();
      for (const p of m.peers || []) on.join(fromWire(p), false);
      if (m.room) on.room(m.room);
      if (m.cafe) on.cafe(m);
      if (m.picnic) on.picnic(m);   // เซิร์ฟเวอร์รุ่นเก่าไม่มีก้อนนี้ = ลานปิกนิกเล่นในเครื่อง
    }
    else if (m.t === 'lamp') on.lamp(m);
    else if (m.t === 'cafe') on.cafe(m);
    else if (m.t === 'cafeno') on.cafeno(m);
    else if (m.t === 'picnic') on.picnic(m);
    else if (m.t === 'picnicno') on.picnicno(m);
    else if (m.t === 'nosit') on.nosit(fromWire(m));
    else if (m.t === 'say') on.say(m);
    else if (m.t === 'sayno') on.sayno(m.why);
    else if (m.t === 'join' && m.p) on.join(fromWire(m.p), true);
    else if (m.t === 'st') on.state(m.id, fromWire(m));
    else if (m.t === 'look') on.look(m.id, m);
    else if (m.t === 'leave') on.leave(m.id);
  };
  s.onerror = () => {};
  s.onclose = () => {
    if (ws === s) ws = null;
    drop();
    schedule();
  };
}
function schedule() {
  if (!want) return;
  clearTimeout(retry);
  retry = setTimeout(connect, backoff);
  backoff = Math.min(15000, backoff * 2);
}
function send(obj) {
  if (ws?.readyState === 1 && myId) ws.send(JSON.stringify(obj));
}
/** สถานะตัวเราเปลี่ยน (เดิน/หยุด/หัน/กระโดด/นั่ง/ทำท่า/เปลี่ยนชั้น) */
export const sendState = (st) => send({ t: 'st', ...toWire(st) });
/** เปลี่ยนชื่อ/ตัว/ชุด */
export const sendLook = (look) => send({ t: 'look', ...look });
/** แชต: k = 'p' ประโยคสำเร็จรูป · 's' สติกเกอร์ · 'x' พิมพ์เอง (สมาชิก) — ห้องตรวจแล้วส่งกลับมาให้ทุกตัวในชั้น */
export const sendSay = (k, v) => send({ t: 'say', k, v });
/** โต๊ะอาหาร: { a: 'sit'|'stand'|'pick'|'ask'|'yes'|'no'|'off'|'order', ... } — กติกาอยู่ใน cafe/rules.js ห้องเป็นคนตัดสิน */
export const sendCafe = (m) => send({ ...m, t: 'cafe' });
/** ลานปิกนิก: คำสั่งแบบเดียวกับโต๊ะอาหาร (กติกา picnic/rules.js) */
export const sendPicnic = (m) => send({ ...m, t: 'picnic' });
/** กดโคมไฟชั้น 2 — ทุกคนในห้องเห็นเปิด/ปิดตาม */
export const sendLamp = (lampOn) => send({ t: 'lamp', on: !!lampOn });
