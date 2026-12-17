// src/shop.js
// ─────────────────────────────────────────────────────────────
// ร้านเหมียว — ข้อมูลร้าน (ผู้ใช้ 25 ต.ค. 2026: "จัดวางหน้า UI รอไว้ก่อน เดี๋ยวมาแก้กัน")
//
// ตอนนี้เป็นหน้าตาอย่างเดียว: ปุ่มแลก/ซื้อยังไม่ทำงาน ราคา อัตราแลก เพดานรายวัน เป็นค่าตั้งไว้ก่อนทั้งหมด
// ของจริงตามแผนใน GAME_PLAN.md (ระบบแต้ม → ทอง · ร้านค้า): การแลกและการซื้อควรให้เซิร์ฟเวอร์ตัดสิน
// ไม่ใช่หักทองในเครื่อง — ทำตอนผู้ใช้สั่งเริ่มระบบนั้น
//
// ที่ทำงานจริงแล้ว: นับค่าขนมที่เก็บได้ "วันนี้" (รวมทุกรอบ) ไว้โชว์เทียบเพดาน — เก็บในเครื่อง
//
// ── แลกทอง: เปิดจริงเฉพาะเซิร์ฟเวอร์ทดสอบ (SHOP_LIVE · ผู้ใช้ 25 ต.ค. 2026 เลือก "แบบ A") ──
// แลกในเครื่อง: หักยอดวันนี้ที่ยังไม่แลก แล้วบวกทองผ่าน addGold (ซิงก์ขึ้นคลาวด์ตามระบบทองเดิม)
// ⚠ โกงได้ (แก้ข้อมูลในเครื่อง) และเซิร์ฟเวอร์ทดสอบใช้ฐานข้อมูลเดียวกับเกมจริง — ทองที่แลกตอนเทสเข้าบัญชีจริง
// ⚠ ก่อนเปิดในเกมจริงต้องย้ายไปให้เซิร์ฟเวอร์ตัดสิน (แบบ B) — เกมจริง (meowzing.vercel.app) ปุ่มยังกดไม่ได้
// ─────────────────────────────────────────────────────────────
import { loadPref, savePref } from './storage.js';
import { todayKey } from './daily.js';
import { addGold } from './gacha.js';
import { SOAPS, scentOf } from './soaps.js';

/**
 * แลกทองได้จริงไหมบนเครื่องนี้ — เครื่องพัฒนา (vite dev) · ลิงก์ทดสอบ meowzing-test · ลิงก์ Preview ของ Vercel
 * ลิงก์เกมจริงไม่ตรงทั้งสามแบบ = ปุ่มแลกปิด (ไม่ต้องจำไปปิดเองตอน deploy จริง)
 */
export const SHOP_LIVE = import.meta.env.DEV
  || location.hostname === 'meowzing-test.vercel.app'
  || /^meowzing-[a-z0-9]+-evanjaaas-projects\.vercel\.app$/.test(location.hostname);

/** แลกค่าขนมเปียก → ทอง */
export const EXCHANGE = {
  treats: 1_000_000,     // ค่าขนมเท่านี้
  gold: 10_000,          // แลกได้ทองเท่านี้ (1 ล้าน → 1 หมื่น ตามที่คุยไว้)
  dailyCap: 5_000_000,   // เพดานค่าขนมที่นับได้ต่อวัน (เก็บเกินเพดาน = ไม่นับเพิ่ม)
  steps: [0.5, 1],       // ปุ่มลัดในการ์ด "ระบุจำนวนค่าขนม": ครึ่ง · ทั้งหมดที่แลกได้ (ผู้ใช้ 12 ธ.ค. เอา ¼ ออก)
};

/**
 * ของในร้านแต่ละหมวด — icon = id ใน render/items.js (มีภาพวาดอยู่แล้ว) หรืออีโมจิ (ของที่ยังไม่มีภาพ)
 * pack = ซื้อยกแพ็ก (จำนวน · ส่วนลด %) · tag = ป้ายมุมการ์ด
 * gives = ของที่เข้ากระเป๋าเมื่อรหัสไม่ตรงกับ icon · base = ชิ้นเดี่ยวที่ใช้เทียบราคาว่าประหยัดเท่าไร
 * ข้าวเม็ด (ผู้ใช้ 17 ธ.ค. 2026): 1 ถ้วย = 1 มื้อ · กล่องเล็ก 1 กก. = 10 ถ้วย · กล่องกลาง 3 กก. = 30 ถ้วย — กติกาหน้าเทอาหารอยู่ใน town/feed/logic.js
 * สบู่ (ผู้ใช้ 17 ธ.ค. 2026 · src/soaps.js): uses = ซื้อ 1 ก้อน/ขวด ได้กี่ครั้ง (เข้ากระเป๋าเป็นจำนวนครั้ง) · unit = หน่วยเรียก
 * old = เลิกขายแล้ว — เก็บชื่อไว้ให้กระเป๋าของคนที่ยังมีอยู่ ไม่ขึ้นแผงเมื่อเซิร์ฟเวอร์ปิดขาย
 * ⚠ เพิ่ม/แก้สินค้าต้องแก้ shop_catalog ใน supabase/town.sql ด้วย (เซิร์ฟเวอร์ที่ยังไม่มีแถวนั้น = ร้านซ่อนสินค้าให้เอง)
 */
export const SHOP_TABS = [
  { id: 'exchange', ico: '💰', name: 'แลกทอง', title: 'แลกค่าขนมเป็นทอง' },
  { id: 'food', ico: '🍣', name: 'ของกิน', title: 'ของกินน้องแมว' },
  { id: 'toy', ico: '🧶', name: 'ของเล่น', title: 'ของเล่นน้องแมว' },
  { id: 'care', ico: '🧴', name: 'ยา & ดูแล', title: 'ยาและของดูแลน้อง' },
  { id: 'home', ico: '🛁', name: 'แต่งบ้าน', title: 'อัปเกรดบ้านลูกเหมียว' },
];

export const SHOP_ITEMS = {
  food: [
    { id: 'kibble', icon: 'kibble', name: 'ข้าวเม็ดกรุบกรอบ', desc: 'ถุงแบ่ง เทได้ 1 มื้อ · ความผูกพัน +1', price: 100 },
    { id: 'kibble10', icon: 'kibblebox', gives: 'kibble', name: 'ข้าวเม็ด กล่องเล็ก', desc: '1 กก. เทได้ 10 มื้อ', price: 900, pack: [10, 10], tag: 'คุ้ม' },
    { id: 'kibble30', icon: 'kibblem', gives: 'kibblem', base: 'kibble', name: 'ข้าวเม็ด กล่องกลาง', desc: '3 กก. เทได้ 30 มื้อ', price: 2500, pack: [30, 17], tag: 'คุ้มสุด' },
    { id: 'fish', icon: 'fish', name: 'ปลาทูนึ่ง', desc: 'หั่นแบ่งได้ 2 มื้อ · ความผูกพัน +3', price: 400 },
    { id: 'fish5', icon: 'fish', name: 'ปลาทู ยกแพ็ก', desc: '5 ตัว คุ้มกว่า', price: 1800, pack: [5, 10] },
    { id: 'salmon', icon: 'salmon', name: 'แซลมอนชิ้นโต', desc: 'หั่นแบ่งได้ 2 มื้อ · ความผูกพัน +5', price: 900, tag: 'โปรวันนี้' },
  ],
  toy: [
    { id: 'feather', icon: 'feather', name: 'ไม้ตกแมว', desc: 'ซื้อครั้งเดียวเล่นได้ตลอด', price: 1500 },
    { id: 'ball', icon: 'ball', name: 'บอลกระดิ่ง', desc: 'ซื้อครั้งเดียวเล่นได้ตลอด', price: 2500 },
    { id: 'mouse', icon: 'mouse', name: 'หนูของเล่น', desc: 'ซื้อครั้งเดียวเล่นได้ตลอด', price: 4000, tag: 'ใหม่' },
  ],
  care: [
    { id: 'grow', icon: 'grow', name: 'ยาเร่งโต', desc: 'น้องโตขึ้นทันที 2 วัน · ใช้ได้ตัวละ 1 ขวด', price: 3000, tag: 'ขายเป็นรอบ' },
    ...SOAPS.map((s) => ({ id: s.id, icon: s.id, name: s.name, desc: s.kind === 'bar' ? `สี${scentOf(s.scent).color} · อาบได้ 20 ครั้ง` : `สี${scentOf(s.scent).color} · อาบได้ 50 ครั้ง หอมนานกว่า`, price: s.price, uses: s.uses, unit: s.unit })),
    { id: 'vitamin', icon: 'vitamin', name: 'วิตามินขนสวย', desc: 'ความผูกพัน +2 วันละครั้ง', price: 800 },
    { id: 'shampoo', icon: 'shampoo', name: 'แชมพูหอม', desc: 'ขวดเล็กแบบเก่า อาบได้ 1 ครั้ง', price: 500, old: true },
  ],
  home: [
    { id: 'tub', icon: 'tub', name: 'อ่างอาบน้ำใหญ่', desc: 'อาบน้ำเร็วขึ้น', price: 8000 },
    { id: 'bed', icon: 'bed', name: 'เบาะนุ่มพิเศษ', desc: 'นอนพักฟื้นเร็วขึ้น', price: 6000 },
    { id: 'tree', icon: 'tree', name: 'คอนโดแมวสูง', desc: 'เล่นสนุกขึ้น ความผูกพัน +1', price: 10000 },
  ],
};

// ── ยาเร่งโต: ขายเป็นรอบเวลา (ผู้ใช้ตกลง 3 ธ.ค. · ทำ 4 ธ.ค. 2026) ──
// วันละ 2 รอบตามเวลาไทย · ซื้อได้วันละ 1 ขวด (เก็บสะสมได้) · ทองในเกมเท่านั้น ไม่มีเงินจริง
// ⚠ ต้องตรงกับ town_grow_take ใน supabase/town.sql (เซิร์ฟเวอร์ตัดสินจริง — ค่าตรงนี้ใช้โชว์หน้าจอ/โหมดทดลอง)
// ป้ายบอกเวลาเปิดขายเป็นเวลาจริงของรอบถัดไป ไม่ใช่นับถอยหลังเร่งให้ซื้อ (กฎ Play · ผู้เล่นเด็ก)
export const GROW_SALE = {
  item: 'grow',
  windows: [[12, 13], [19, 21]],   // [ชั่วโมงเริ่ม, ชั่วโมงปิด) เวลาไทย
  perDay: 1,
};
const TH = 7 * 3600 * 1000, DAY = 86400000, HOUR = 3600000;
/**
 * สถานะร้านยาเร่งโต ณ เวลา ms → { open, until, next }
 *   open = ขายอยู่ · until = เวลาปิดรอบนี้ (ms) · next = เวลาเปิดรอบถัดไป (ms · ตอนปิดอยู่)
 */
export function growSale(ms = Date.now()) {
  const local = ms + TH, day0 = Math.floor(local / DAY) * DAY, h = (local - day0) / HOUR;
  for (const [a, b] of GROW_SALE.windows) if (h >= a && h < b) return { open: true, until: day0 + b * HOUR - TH, next: 0 };
  const later = GROW_SALE.windows.find(([a]) => h < a);
  const next = later ? day0 + later[0] * HOUR - TH : day0 + DAY + GROW_SALE.windows[0][0] * HOUR - TH;
  return { open: false, until: 0, next };
}
/** "12:00–13:00 · 19:00–21:00" */
export const growSaleText = () => GROW_SALE.windows.map(([a, b]) => `${a}:00–${b}:00`).join(' · ');

// ── ค่าขนมที่เก็บได้วันนี้ (รวมทุกรอบ ไม่เกินเพดาน) ──
const DAY_PREF = 'shopDay';

/** { got: เก็บแล้ววันนี้ (ไม่เกินเพดาน), used: แลกไปแล้ว, left: ยังแลกได้, cap: เพดานต่อวัน } */
export function shopToday() {
  const d = loadPref(DAY_PREF, null);
  const today = d && d.day === todayKey();
  const got = Math.min(today ? d.got | 0 : 0, EXCHANGE.dailyCap);
  const used = Math.min(got, today ? d.used | 0 : 0);
  return { got, used, left: got - used, cap: EXCHANGE.dailyCap };
}

/** จบรอบ (showGameOver) — บวกค่าขนมของรอบนี้เข้ายอดวันนี้ */
export function addTodayTreats(n) {
  if (!(n > 0)) return;
  const { got, used } = shopToday();
  savePref(DAY_PREF, { day: todayKey(), got: Math.min(EXCHANGE.dailyCap, got + Math.floor(n)), used });
}

/**
 * แลกค่าขนมที่ยังไม่แลกของวันนี้เป็นทอง (เฉพาะ SHOP_LIVE) — คืนทองที่ได้ (0 = แลกไม่ได้)
 * ปัดค่าขนมลงให้ลงตัวกับทองเต็มเหรียญ เศษที่เหลือยังอยู่ให้แลกรอบหน้า
 */
export function exchangeTreats(treats) {
  if (!SHOP_LIVE) return 0;
  const { got, used, left } = shopToday();
  const per = EXCHANGE.treats / EXCHANGE.gold;   // ค่าขนมต่อทอง 1 เหรียญ
  const gold = Math.floor(Math.min(treats, left) / per);
  if (gold <= 0) return 0;
  savePref(DAY_PREF, { day: todayKey(), got, used: used + gold * per });
  addGold(gold);
  return gold;
}

/** ค่าขนมจำนวนนี้แลกได้ทองเท่าไหร่ */
export function treatsToGold(treats) {
  return Math.floor((treats / EXCHANGE.treats) * EXCHANGE.gold);
}
