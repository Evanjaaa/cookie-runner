// src/town/wallet.js
// ─────────────────────────────────────────────────────────────
// กระเป๋าเงินของหน้าเมือง — ทอง · กระเป๋าของ · ค่าขนมวันนี้ · ราคาสินค้า
//
// สองโหมด:
//   server = เข้าสู่ระบบแล้ว + รัน supabase/town.sql แล้ว → ทุกการซื้อ/แลกให้ฐานข้อมูลตัดสิน (ทองจริงของบัญชี)
//   demo   = ยังไม่ได้เข้าสู่ระบบ / ยังไม่ได้รัน SQL / ไม่มีเน็ต → ทองทดลองในเครื่อง แยกจากทองจริง (ไม่แตะเกม)
// หน้าจอถาม mode/reason ไปบอกผู้เล่นตรง ๆ ว่ากำลังใช้แบบไหน
//
// ของที่สั่งร้านออนไลน์ (ห้องน้องเหมียว · ผู้ใช้ 3 ธ.ค. 2026 · delivery.js): จ่ายแล้วของเข้ากระเป๋าบนเซิร์ฟเวอร์ทันที
//   แต่ "ยังไม่ถึงมือ" จนกว่าจะเดินไปรับกล่องพัสดุหน้าประตู → กันไว้ (hold) · W.bag = ของในกระเป๋า − ของที่ยังไม่ได้รับ
//   ทุกที่ที่อ่าน W.bag (เทอาหาร อาบน้ำ ของเล่น กระเป๋า) จึงใช้ของได้เฉพาะที่รับแล้ว
// ─────────────────────────────────────────────────────────────
import { restoreSession, callRpc, cloudReady, pushPlayer } from '../net/cloud.js';
import { loadPref, savePref, saveGold, loadGold } from '../storage.js';
import { getGold } from '../gacha.js';
import { getGems, addGems } from '../vault.js';
import { SHOP_ITEMS, EXCHANGE, shopToday, GROW_SALE, growSale } from '../shop.js';
import { now, dayKey } from '../clock.js';
import { priceOf } from './cafe/menu.js';
import { potion } from './potion/potions.js';
import { PRICE as CANDY_PRICE } from './candy/goods.js';
import { ON_TEST_SITE } from '../test-site.js';

const DEMO_PREF = 'townDemo';

/** รายการสินค้าจาก shop.js แปลงเป็นรูปเดียวกับ shop_catalog (ใช้ตอนโหมดทดลอง และเป็นค่าเริ่มก่อนเซิร์ฟเวอร์ตอบ) */
function localCatalog() {
  const out = [];
  for (const [tab, list] of Object.entries(SHOP_ITEMS)) {
    for (const it of list) {
      if (it.old) continue;   // เลิกขายแล้ว
      const base = it.pack ? it.gives || it.icon : it.id;
      out.push({ id: it.id, tab, price: it.price, gives: base, qty: it.uses || (it.pack ? it.pack[0] : 1), max_own: tab === 'toy' || tab === 'home' ? 1 : null });
    }
  }
  return out;
}

/** ค่าส่งร้านออนไลน์ต่อการสั่งหนึ่งครั้ง (ทอง) — ต้องตรงกับ v_fee ใน town_order (supabase/town.sql) */
export const DELIVERY_FEE = 50;
/** ร้านออนไลน์จ่ายด้วยอัญมณีชมพูแทนทองได้ (ผู้ใช้ 4 ธ.ค. 2026) — ทอง GEM_RATE = อัญมณี 1 (ปัดขึ้น) · ค่าส่ง 50 ทอง = 5 อัญมณี
 *  ต้องตรงกับ v_rate ใน town_order (supabase/town.sql) */
export const GEM_RATE = 10;
export const gemCost = (gold) => Math.ceil(Math.max(0, gold) / GEM_RATE);

let RAW = {};    // กระเป๋าจริง (เซิร์ฟเวอร์/ในเครื่อง)
let HOLD = {};   // ของที่สั่งแล้วแต่ยังไม่ได้รับ (delivery.js ตั้ง)
const W = {
  mode: 'demo',
  reason: '',
  gold: 0,
  gems: 0,   // อัญมณีชมพู — server = ของบัญชี (players.gems) · demo = อัญมณีทดลอง ไม่แตะของจริง
  bag: {},
  today: { got: 0, used: 0, cap: EXCHANGE.dailyCap },
  catalog: localCatalog(),
  grow: { day: '', n: 0 },   // ยาเร่งโตที่ซื้อไปแล้ววันนี้ (เซิร์ฟเวอร์ = grow_today จาก town_state · ทดลอง = ในเครื่อง)
};

/**
 * ซื้อยาเร่งโตได้อีกกี่ขวดตอนนี้ + เหตุผลถ้าไม่ได้ → { left, why: '' | 'closed' | 'done' }
 * เช็คฝั่งหน้าจอเพื่อโชว์ปุ่ม/ข้อความ — เซิร์ฟเวอร์เช็คซ้ำเอง (town_grow_take)
 */
export function growBuyable() {
  const n = W.grow.day === dayKey() ? W.grow.n : 0;
  const left = Math.max(0, GROW_SALE.perDay - n);
  if (!growSale(now()).open) return { left: 0, why: 'closed' };
  return { left, why: left ? '' : 'done' };
}
const GROW_MSG = { closed: 'ยาเร่งโตยังไม่เปิดขาย', done: 'วันนี้ซื้อยาเร่งโตครบแล้ว' };
/** จำนวนยาเร่งโตที่รายการนี้จะได้ (ซื้อแพ็กอื่นไม่มี grow = 0) */
const growQty = (c, n = 1) => (c?.gives === GROW_SALE.item ? c.qty * n : 0);
function noteGrow(q) {
  if (!q) return;
  const d = dayKey();
  W.grow = { day: d, n: (W.grow.day === d ? W.grow.n : 0) + q };
}

/** W.bag = กระเป๋าจริง − ของที่ยังไม่ได้รับ */
function view() {
  const out = {};
  for (const [k, v] of Object.entries(RAW)) { const n = (Number(v) || 0) - (HOLD[k] || 0); if (n > 0) out[k] = n; }
  W.bag = out;
}
/** ของที่ยังไม่ได้รับ { รหัสของ: จำนวน } — delivery.js เรียกทุกครั้งที่กล่องพัสดุเปลี่ยน */
export function setHold(map) {
  HOLD = { ...(map || {}) };
  view();
}

// ── เงินทดลองบนเว็บทดสอบ (ผู้ใช้ 23 ธ.ค. 2026) ──
// เว็บทดสอบใช้ฐานข้อมูลเดียวกับเกมจริง → ล็อกอินอยู่แล้วกด "เสกเงิน" = สลับไปใช้ยอดทดลองในหน่วยความจำ ไม่ยิงคำสั่งซื้อไปเซิร์ฟเวอร์เลย
// REAL = ของจริงที่พักไว้ · จบเมื่อกด "กลับเงินจริง" / ออกจากถนนในเมือง / เปิดหน้าใหม่ — ของที่ซื้อระหว่างทดลองหายไปด้วย
let REAL = null;
const live = () => W.mode === 'server' && !REAL;   // ใช้เงินจริงของบัญชีอยู่
export const trialOn = () => !!REAL;
/** เสกเงินได้ไหม: โหมดทดลอง (ไม่ล็อกอิน) ได้เสมอ · ล็อกอิน = เฉพาะเว็บทดสอบ/เครื่องพัฒนา */
export const canConjure = () => W.mode !== 'server' || ON_TEST_SITE || !!import.meta.env.DEV;
/** กลับไปใช้เงินจริง + ขอยอดล่าสุดจากเซิร์ฟเวอร์ */
export async function endTrial() {
  if (!REAL) return false;
  W.gold = REAL.gold; W.gems = REAL.gems; W.grow = REAL.grow; RAW = REAL.bag; REAL = null;
  view();
  const { data, error } = await callRpc('town_state');
  if (!error && !REAL) applyServer(data);
  return true;
}

/** ใช้เงินจริงของบัญชีอยู่ไหม (ไม่ใช่โหมดทดลอง/เงินเสก) */
export const realMoney = () => live();
/** ยอดหลังสุ่มกาช่าในเมืองด้วยเงินทดลอง */
export function setTrialMoney(gold, gems) { if (live()) return; W.gold = gold; W.gems = gems; saveDemo(); }
/** สุ่มกาช่าในเมืองด้วยเงินจริงแล้ว: โชว์ยอดในเครื่องทันที แล้วค่อยถามเซิร์ฟเวอร์ (หลังส่งขึ้นเสร็จ) */
export function peekLocalMoney() { if (live()) { W.gold = loadGold(); W.gems = getGems(); } }
export async function syncWallet() {
  if (!live()) return;
  const { data, error } = await callRpc('town_state');
  if (!error) applyServer(data);
}
/** หน้าเมืองไม่มีตัวซิงก์: เปลี่ยนชุด/ตัวน้องแล้วส่งขึ้นคลาวด์เอง ไม่งั้นกลับหน้าแรกแล้วได้ชุดเก่า */
let look = null, lookT = 0, lookDone = Promise.resolve();
export function flushLook() { clearTimeout(lookT); if (look && W.mode === 'server') { const l = look; look = null; lookDone = pushPlayer(l).catch(() => false); } return lookDone; }
export function saveLook(l) { if (W.mode !== 'server') return; look = { ...look, ...l }; clearTimeout(lookT); lookT = setTimeout(flushLook, 500); }
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => { if (look) flushLook(); });

function applyServer(d) {
  if (!d || REAL) return;
  W.gold = Number(d.gold) || 0;
  RAW = d.bag || {};
  view();
  W.today = { got: Number(d.today?.got) || 0, used: Number(d.today?.used) || 0, cap: Number(d.today?.cap) || EXCHANGE.dailyCap };
  if (Array.isArray(d.catalog) && d.catalog.length) W.catalog = d.catalog;
  W.grow = { day: dayKey(), n: Number(d.grow_today) || 0 };
  // ให้เกมในเครื่องเดียวกันเห็นยอดใหม่ทันที (เปิดเกมใหม่ คลาวด์ก็ชนะอยู่แล้ว — ดู net/sync.js writeLocal)
  saveGold(W.gold);
  // อัญมณี: town.sql รอบใหม่ส่ง gems มาด้วย → ให้ของในเครื่องตรงกับเซิร์ฟเวอร์ (ยังไม่รัน SQL = ใช้ยอดในเครื่อง)
  if (d.gems != null) { W.gems = Math.max(0, Number(d.gems) || 0); addGems(W.gems - getGems()); } else W.gems = getGems();
}

function loadDemo() {
  const d = loadPref(DEMO_PREF, null);
  // ทองทดลองเริ่มจากยอดทองในเครื่องตอนเปิดเมืองครั้งแรก — ใช้จ่ายไปไม่ลดทองจริง
  const demo = d && typeof d === 'object' ? d : { gold: getGold(), bag: {}, day: '', used: 0 };
  const t = shopToday();
  const sameDay = demo.day === new Date().toDateString();
  W.gold = demo.gold | 0;
  W.gems = demo.gems != null ? Math.max(0, demo.gems | 0) : getGems();   // อัญมณีทดลองเริ่มจากยอดในเครื่อง
  RAW = demo.bag || {};
  view();
  W.today = { got: t.got, used: sameDay ? Math.min(t.got, demo.used | 0) : 0, cap: t.cap };
  W.catalog = localCatalog();
  W.grow = demo.grow && typeof demo.grow === 'object' ? { day: String(demo.grow.day || ''), n: Number(demo.grow.n) || 0 } : { day: '', n: 0 };
}
function saveDemo() {
  if (REAL) return;   // เงินทดลองของบัญชีจริง: อยู่ในหน่วยความจำอย่างเดียว
  savePref(DEMO_PREF, { gold: W.gold, gems: W.gems, bag: RAW, day: new Date().toDateString(), used: W.today.used, grow: W.grow });
}

/** ข้อความ error ของฐานข้อมูล → ข้อความไทยที่ตั้งไว้ในฟังก์ชัน (raise exception '...') */
function errText(e) {
  const m = e?.message || '';
  const th = m.match(/(ทองไม่พอ|อัญมณีไม่พอ|มีของชิ้นนี้แล้ว|ไม่มีสินค้านี้|ค่าขนมยังไม่พอแลก|ต้องเข้าสู่ระบบก่อน|ไม่พบข้อมูลผู้เล่น|ยาเร่งโตยังไม่เปิดขาย|วันนี้ซื้อยาเร่งโตครบแล้ว)/);
  return th ? th[1] : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง';
}

/** เริ่มต้น: ลองโหมดเซิร์ฟเวอร์ ไม่ได้ = ตกไปโหมดทดลองพร้อมเหตุผล */
export async function initWallet() {
  // town.html?demo = บังคับโหมดทดลอง (ทดสอบ/ดูหน้าตาโดยไม่แตะทองจริง — สคริปต์ทดสอบต้องใช้ทางนี้เสมอ)
  if (new URLSearchParams(location.search).has('demo')) { loadDemo(); W.mode = 'demo'; W.reason = 'เปิดด้วย ?demo'; return W; }
  if (!cloudReady) { loadDemo(); W.mode = 'demo'; W.reason = 'ยังไม่ได้ตั้งค่าเซิร์ฟเวอร์'; return W; }
  const user = await restoreSession();
  if (!user) { loadDemo(); W.mode = 'demo'; W.reason = 'ยังไม่ได้เข้าสู่ระบบในเกม'; return W; }
  // รายงานค่าขนมที่เก็บได้วันนี้ (ยอดรวม · เซิร์ฟเวอร์เก็บค่าที่มากกว่าและไม่เกินเพดาน)
  await callRpc('town_report_treats', { p_total: shopToday().got });
  const { data, error } = await callRpc('town_state');
  if (error) {
    loadDemo();
    W.mode = 'demo';
    W.reason = error.code === 'PGRST202' || /town_state/.test(error.message || '')
      ? 'ยังไม่ได้รัน supabase/town.sql' : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้';
    return W;
  }
  W.mode = 'server';
  W.reason = '';
  W.uid = user;   // restoreSession คืนรหัสบัญชีมาเลย
  applyServer(data);
  return W;
}

export function wallet() { return W; }

/** ราคา/ของที่ได้ของสินค้าชิ้นนี้ (ตามเซิร์ฟเวอร์ถ้าเชื่อมอยู่) */
export function catalogItem(id) {
  return W.catalog.find((c) => c.id === id) || null;
}

/** ซื้อหนึ่งรายการ → { ok, msg } */
export async function buy(id) {
  const c = catalogItem(id);
  if (!c) return { ok: false, msg: 'ไม่มีสินค้านี้' };
  const gq = growQty(c);
  if (gq) { const g = growBuyable(); if (g.left < gq) return { ok: false, msg: GROW_MSG[g.why] || GROW_MSG.done }; }
  if (live()) {
    const { data, error } = await callRpc('town_buy', { p_item: id });
    if (error) return { ok: false, msg: errText(error) };
    applyServer(data);
    return { ok: true };
  }
  if (c.max_own && (RAW[c.gives] || 0) >= c.max_own) return { ok: false, msg: 'มีของชิ้นนี้แล้ว' };
  if (W.gold < c.price) return { ok: false, msg: 'ทองไม่พอ' };
  W.gold -= c.price;
  RAW[c.gives] = (RAW[c.gives] || 0) + c.qty;
  noteGrow(gq);
  view();
  saveDemo();
  return { ok: true };
}

/** มีของชิ้นนี้ (รวมที่กำลังส่งมา) กี่ชิ้น — ใช้เช็คของที่มีได้ชิ้นเดียว */
export const ownedQty = (gives) => Number(RAW[gives]) || 0;

/**
 * สั่งร้านออนไลน์ทีเดียวหลายรายการ + ค่าส่ง → { ok, msg, gives: { รหัสของ: จำนวนที่ได้ }, total, pay }
 * server = town_order (ฐานข้อมูลคิดราคา/ค่าส่ง/หักทองหรืออัญมณีในคำสั่งเดียว) · demo = ในเครื่อง
 * @param items { รหัสสินค้า: จำนวนที่สั่ง }
 * @param pay 'gold' | 'gems' (อัญมณี = gemCost(ยอดทองรวม))
 */
export async function order(items, pay = 'gold') {
  if (REAL) return { ok: false, msg: 'กำลังใช้เงินทดลอง สั่งร้านออนไลน์ไม่ได้' };
  const gem = pay === 'gems';
  const ids = Object.keys(items || {}).filter((id) => items[id] > 0);
  if (!ids.length) return { ok: false, msg: 'ยังไม่มีของในตะกร้า' };
  const gives = {};
  let total = DELIVERY_FEE;
  for (const id of ids) {
    const c = catalogItem(id);
    if (!c) return { ok: false, msg: 'ไม่มีสินค้านี้' };
    const n = Math.max(1, Math.min(99, Math.floor(items[id])));
    if (c.max_own && (RAW[c.gives] || 0) + c.qty * n > c.max_own) return { ok: false, msg: 'มีของชิ้นนี้แล้ว' };
    total += c.price * n;
    gives[c.gives] = (gives[c.gives] || 0) + c.qty * n;
  }
  const gq = gives[GROW_SALE.item] || 0;
  if (gq) { const g = growBuyable(); if (g.left < gq) return { ok: false, msg: GROW_MSG[g.why] || GROW_MSG.done }; }
  if (W.mode === 'server') {
    const p = Object.fromEntries(ids.map((id) => [id, Math.max(1, Math.min(99, Math.floor(items[id])))]));
    // จ่ายทองส่งแค่ p_items (ใช้ได้กับ SQL รอบก่อน) · จ่ายอัญมณีต้องมี town.sql รอบใหม่
    const { data, error } = await callRpc('town_order', gem ? { p_items: p, p_pay: 'gems' } : { p_items: p });
    if (error) {
      if (error.code === 'PGRST202' || /town_order/.test(error.message || '')) return { ok: false, msg: 'ยังไม่ได้รัน supabase/town.sql รอบใหม่ (ร้านออนไลน์)' };
      return { ok: false, msg: errText(error) };
    }
    applyServer(data);
    return { ok: true, gives, total, pay };
  }
  if (gem) {
    if (W.gems < gemCost(total)) return { ok: false, msg: 'อัญมณีไม่พอ' };
    W.gems -= gemCost(total);
  } else {
    if (W.gold < total) return { ok: false, msg: 'ทองไม่พอ' };
    W.gold -= total;
  }
  for (const [k, v] of Object.entries(gives)) RAW[k] = (RAW[k] || 0) + v;
  noteGrow(gq);
  view();
  saveDemo();
  return { ok: true, gives, total, pay };
}

/**
 * ใช้ของในกระเป๋าหนึ่งชิ้น (เทอาหารให้น้องในห้องเลี้ยง — town/feed/) → { ok, msg }
 * server = ให้ฐานข้อมูลหัก (town_use_item ใน supabase/town.sql) · demo = หักในเครื่อง
 */
export async function useItem(id) {
  if ((W.bag[id] || 0) <= 0) return { ok: false, msg: 'ของหมดแล้ว' };
  if (live()) {
    const { data, error } = await callRpc('town_use_item', { p_item: id });
    if (error) {
      if (error.code === 'PGRST202' || /town_use_item/.test(error.message || '')) return { ok: false, msg: 'ยังไม่ได้รัน supabase/town.sql รอบใหม่' };
      return { ok: false, msg: /ของหมดแล้ว/.test(error.message || '') ? 'ของหมดแล้ว' : errText(error) };
    }
    applyServer(data);
    return { ok: true };
  }
  RAW[id] = (RAW[id] || 0) - 1;
  view();
  saveDemo();
  return { ok: true };
}

/**
 * จ่ายค่าอาหารลานอาหารเหมียว (town/cafe/) → { ok, msg, note } · ids = รหัสเมนูทั้งบิล (ของเรา + ของเพื่อน)
 * server = town_cafe_pay คิดราคาเอง (supabase/town-cafe.sql) · ยังไม่ได้รัน SQL = ไม่หักทอง บอกตรง ๆ ว่ามื้อนี้ฟรี · demo = ทองทดลอง
 */
export async function payMeal(ids, pay = 'gold') {
  const gem = pay === 'gems';   // จ่ายอัญมณีชมพูแทนทอง (ผู้ใช้ 22 ธ.ค. · อัตราเดียวกับร้านออนไลน์ GEM_RATE)
  if (live()) {
    const { data, error } = await callRpc('town_cafe_pay', gem ? { p_items: ids, p_pay: 'gems' } : { p_items: ids });
    if (error) {
      if (error.code === 'PGRST202' || /town_cafe_pay/.test(error.message || '')) return { ok: true, note: 'ระบบจ่ายเงินของลานอาหารยังไม่เปิด มื้อนี้ทานฟรีนะ' };
      return { ok: false, msg: errText(error) };
    }
    applyServer(data);
    return { ok: true };
  }
  const total = priceOf(ids);
  if (gem) {
    if (W.gems < gemCost(total)) return { ok: false, msg: 'อัญมณีไม่พอ' };
    W.gems -= gemCost(total);
  } else {
    if (W.gold < total) return { ok: false, msg: 'ทองไม่พอ' };
    W.gold -= total;
  }
  saveDemo();
  return { ok: true };
}

/**
 * ซื้อน้ำยาหนึ่งขวดที่ลานน้ำยาวิเศษ (town/potion/) → { ok, msg, note } · pay = 'gold' | 'gems' (อัตรา GEM_RATE เดียวกับร้านอื่น · ผู้ใช้ 23 ธ.ค.)
 * server = town_potion_buy คิดราคาเอง (supabase/town-potion.sql) · ยังไม่ได้รัน SQL = ไม่หักทอง บอกตรง ๆ ว่าขวดนี้ฟรี · demo = ทองทดลอง
 */
export async function payPotion(id, pay = 'gold') {
  const p = potion(id), gem = pay === 'gems';
  if (!p) return { ok: false, msg: 'ไม่มีน้ำยานี้' };
  if (live()) {
    const { data, error } = await callRpc('town_potion_buy', { p_potion: id, p_pay: gem ? 'gems' : 'gold' });
    if (error) {
      if (error.code === 'PGRST202' || /town_potion_buy/.test(error.message || '')) return { ok: true, note: 'ระบบจ่ายเงินของลานน้ำยายังไม่เปิด ขวดนี้ดื่มฟรีนะ' };
      return { ok: false, msg: errText(error) };
    }
    applyServer(data);
    return { ok: true };
  }
  if (gem) {
    if (W.gems < gemCost(p.price)) return { ok: false, msg: 'อัญมณีไม่พอ' };
    W.gems -= gemCost(p.price);
  } else {
    if (W.gold < p.price) return { ok: false, msg: 'ทองไม่พอ' };
    W.gold -= p.price;
  }
  saveDemo();
  return { ok: true };
}

/**
 * ซื้อสายไหม/ลูกโป่ง (town/candy/) → { ok, msg, note } · kind = 'floss' | 'balloon' · pay = 'gold' | 'gems'
 * server = town_candy_buy คิดราคาเอง (supabase/town-candy.sql) · ยังไม่ได้รัน SQL = ไม่หักทอง บอกตรง ๆ ว่าชิ้นนี้ฟรี · demo = ทองทดลอง
 */
export async function payCandy(kind, pay = 'gold') {
  const price = CANDY_PRICE[kind], gem = pay === 'gems';
  if (!price) return { ok: false, msg: 'ไม่มีสินค้านี้' };
  if (live()) {
    const { data, error } = await callRpc('town_candy_buy', { p_item: kind, p_pay: gem ? 'gems' : 'gold' });
    if (error) {
      if (error.code === 'PGRST202' || /town_candy_buy/.test(error.message || '')) return { ok: true, note: 'ระบบจ่ายเงินของร้านนี้ยังไม่เปิด ชิ้นนี้น้องหุ่นให้ฟรีนะ' };
      return { ok: false, msg: errText(error) };
    }
    applyServer(data);
    return { ok: true };
  }
  if (gem) {
    if (W.gems < gemCost(price)) return { ok: false, msg: 'อัญมณีไม่พอ' };
    W.gems -= gemCost(price);
  } else {
    if (W.gold < price) return { ok: false, msg: 'ทองไม่พอ' };
    W.gold -= price;
  }
  saveDemo();
  return { ok: true };
}

/** ทดสอบ (ปุ่ม "เสกเงิน" ในแผงเทสเมือง light-fx-panel.js · ผู้ใช้ 22 ธ.ค.): เติมทอง/อัญมณีทดลอง
 *  ล็อกอินอยู่ = เริ่มใช้เงินทดลอง (REAL) ไม่แตะเงินจริงของบัญชี */
export function debugMoney(gold = 0, gems = 0) {
  if (!canConjure()) return false;
  if (live()) REAL = { gold: W.gold, gems: W.gems, bag: { ...RAW }, grow: { ...W.grow } };
  W.gold = Math.min(99999999, W.gold + gold);
  W.gems = Math.min(9999999, W.gems + gems);
  saveDemo();
  return true;
}

/** ทดสอบ (แผงทดสอบห้องเลี้ยง): เติมของในกระเป๋า — เฉพาะโหมดทดลอง (โหมดเซิร์ฟเวอร์ = ของจริง ไม่ให้เสก) · คืน false = ทำไม่ได้ */
export function debugBag(id, n) {
  if (W.mode === 'server') return false;
  RAW[id] = (RAW[id] || 0) + n;
  view();
  saveDemo();
  return true;
}

/** แลกค่าขนมเป็นทอง → { ok, gold, msg } */
export async function exchange(treats) {
  if (REAL) return { ok: false, msg: 'กำลังใช้เงินทดลอง แลกทองไม่ได้' };
  if (W.mode === 'server') {
    const { data, error } = await callRpc('town_exchange', { p_treats: Math.floor(treats) });
    if (error) return { ok: false, msg: errText(error) };
    applyServer(data);
    return { ok: true, gold: Number(data?.got_gold) || 0 };
  }
  const per = EXCHANGE.treats / EXCHANGE.gold;
  const left = W.today.got - W.today.used;
  const gold = Math.floor(Math.min(treats, left) / per);
  if (gold <= 0) return { ok: false, msg: 'ค่าขนมยังไม่พอแลก' };
  W.today.used += gold * per;
  W.gold += gold;
  saveDemo();
  return { ok: true, gold };
}
