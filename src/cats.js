// src/cats.js
// ─────────────────────────────────────────────────────────────
// น้องแมวจากกล่อง — ข้อมูลและกติกาการเลี้ยงทั้งหมด (ไม่มีหน้าจอในไฟล์นี้)
//
// ── เรื่องของระบบ ──
// น้องในกล่องคือลูกแมวที่ถูกทิ้ง ผู้เล่นพบระหว่างวิ่ง แล้วพากลับมาเลี้ยงที่บ้าน
// เลี้ยงจาก Lv1 ถึง Lv5 ห้าวัน (ดูแลครบรายการประจำวัน · DAY_GOALS) โตเต็มวัยแล้วย้ายไปอยู่หน้าแรก เลือกลงวิ่งได้
// น้องส้มไม่อยู่ในไฟล์นี้ — เป็นตัวหลักของเกม ไม่ต้องเลี้ยง ไม่กินช่องห้อง
//
// ── ช่อง ── (ผู้ใช้ 3 ธ.ค. 2026: เลิกน้องรอในกล่องหน้าประตู / น้องรอบ้านใหม่)
//   ห้องเลี้ยง 5 ตัว (ROOM_SLOTS · ตัวที่โตแล้ว/สรุปแรงค์แล้วไม่นับ ไม่จำกัดจำนวน)
//   ห้องเต็ม 5 ตัว = เล่นโหมดบอสรายสัปดาห์ (ที่ได้น้องใหม่) ไม่ได้ และรับน้องจากผู้เล่นอื่นไม่ได้
//     ต้องรอน้องในห้องโตจนสรุปแรงค์ให้เหลือ 4 ตัวก่อน — กันคนดองน้องไว้ไม่ยอมเลี้ยง (homeFull / bossBlocked)
//   รับน้องจากผู้เล่นอื่นได้วันละ 1 ตัว (ADOPT_PER_DAY · วัน = ตัดเที่ยงคืนเวลาไทย · นับตอนกดรับการ์ด)
//   ข้อมูลเก่าที่มีน้องรอในกล่อง ('wait') / รอบ้านใหม่ ('foster') ย้ายเข้าห้องตอนโหลด
//
// ── การ์ดส่งต่อน้อง ── (catcards-ui.js / supabase/cat_cards.sql)
//   ลูกแมว Lv1-2 ส่งการ์ดหาบ้านใหม่กับเพื่อนได้ ระหว่างรอ cat.card บอกว่าการ์ดใบไหนค้างอยู่
//   ย้ายบ้านแล้ว ผู้ส่งลบน้องออก / ผู้รับสร้างน้องตัวใหม่จากสำเนาในการ์ด (ค่าการเลี้ยงเริ่มใหม่)
//
// ── เวลา ──
// ความหิว/ง่วง/ความสะอาด/ความสนุก ไม่ได้มีใครคอยลดทุกวินาที
// แต่ละค่าจำแค่ "ค่าล่าสุด + เวลาที่ตั้ง" แล้วคิดใหม่ทุกครั้งที่อ่าน
// น้องแต่ละตัวจึงมีนาฬิกาของตัวเองตามเวลาที่ดูแลล่าสุด ปิดเกมไปก็ยังนับต่อ
// เวลามาจาก clock.js ซึ่งอิงนาฬิกาเซิร์ฟเวอร์ ไม่ใช่นาฬิกาเครื่อง
//
// ── ปล่อยไว้นาน ๆ ──
// น้องแค่ทำหน้าเศร้า และได้ EXP ครึ่งเดียวจนกว่าจะได้รับการดูแล
// ไม่ป่วย ไม่หนีออกจากบ้าน — น้องเคยถูกทิ้งมาแล้ว ระบบนี้ต้องไม่ทิ้งซ้ำ
//
// ── เก็บที่ไหน ──
// ก้อนเดียวใน pref 'cats' — ขึ้นคลาวด์เองผ่านคอลัมน์ extra (ดู storage.js)
// ─────────────────────────────────────────────────────────────
import { loadPref, savePref } from './storage.js';
import { now, dayKey } from './clock.js';
import { rollFaceId } from './faces.js';
import { rankFor, rollTrait, RANKS } from './rank.js';

export const ROOM_SLOTS = 5;   // ห้องเลี้ยงรับได้ 5 ตัว (ผู้ใช้ 15 พ.ย. 2026 · เดิม 3) — ชามอาหาร 5 ใบ ใบละตัว (BOWL_MAX)
/** รับน้องจากผู้เล่นอื่น (การ์ดส่งต่อ) ได้วันละเท่านี้ตัว (ผู้ใช้ 3 ธ.ค. 2026) */
export const ADOPT_PER_DAY = 1;
export const GROWN_LV = 5;
/** ส่งต่อให้เพื่อนได้ถึงเลเวลนี้ (ลูกแมว) — โตกว่านี้ผูกพันกับบ้านแล้ว */
export const SEND_MAX_LV = 2;

/** EXP สะสมที่ต้องมีเพื่อถึงเลเวลนั้น (ช่อง 0 ไม่ใช้) */
export const LV_EXP = [0, 0, 120, 300, 500, 700];

/**
 * ── รายการประจำวัน (ผู้ใช้ตกลง 3 ธ.ค. · เริ่มทำ 4 ธ.ค. 2026) ──
 * ต่อตัวต่อวัน: ข้าว 2 · น้ำ 2 · เล่น 1 · อาบน้ำ 1 · เข้านอน 1 · ลูบหัว 3 (+ มินิเกมโบนัส 1 ไม่นับเข้าดาว)
 * นับเฉพาะตอนน้องต้องการจริง (ต่ำกว่าเกณฑ์ ACTIONS.below · ลูบนับ 3 ครั้งแรกของวัน) — กดรัวไม่ได้อะไร
 * วัน = ตัดเที่ยงคืนเวลาไทย (dayKey) · นับได้ 24 ชั่วโมง
 * ครบทุกช่อง (ไม่รวมโบนัส) = ดาวของวัน (cat.stars) · ลืมเลี้ยง = แค่ไม่ได้ดาววันนั้น ไม่ลงโทษเพิ่ม
 *
 * ── การโต: ดูแลครบรายการ 1 วัน = โต 1 วัน · ครบ 5 วัน = โต (GROW_DAYS) ──
 * เก็บเป็น EXP เหมือนเดิม: 1 ช่องในรายการ = TICK_EXP · ครบวัน = DAY_EXP_CAP (140) · 700 / 140 = 5 วันพอดี
 * ทำได้บางส่วน = โตตามสัดส่วน · ทำเกินรายการ (ข้าวมื้อที่ 3) ไม่ได้ EXP เพิ่ม
 * เดิม (ก่อน 4 ธ.ค.) โต 7 วัน: เพดาน 100/วัน · EXP ตามชนิดการดูแล · น้องเหงาได้ครึ่งเดียว — เลิกแล้ว
 */
// ผู้ใช้ 4 ธ.ค. 2026 (แบบสมุดลูกแมวใหม่): วันละ 8 ภารกิจ — เอาลูบหัวออก (ยังลูบได้ ได้ความผูกพัน + นับสมุดจด แต่ไม่เป็นงานของวัน)
//   มินิเกมเลิกเป็นโบนัส → เป็นงาน 1 ช่อง · เดิม { feed 2, drink 2, play 1, bathe 1, sleep 1, pet 3 } + โบนัส game 1
export const DAY_GOALS = { feed: 2, drink: 2, play: 1, bathe: 1, sleep: 1, game: 1 };
export const DAY_BONUS = {};
export const DAY_KEYS = Object.keys(DAY_GOALS);
const DAY_TICKS = DAY_KEYS.reduce((n, k) => n + DAY_GOALS[k], 0);   // 8 ช่อง
export const GROW_DAYS = 5;
export const DAY_EXP_CAP = 700 / GROW_DAYS;   // 140
const TICK_EXP = DAY_EXP_CAP / DAY_TICKS;     // 17.5

/**
 * สายพันธุ์ที่พบได้ในกล่อง — โอกาสอิงสัดส่วนสีแมวที่พบบ่อยในโลกจริงแบบคร่าว ๆ
 * id ตรงกับจานสีใน skins.js (น้องส้มไม่อยู่ในกล่อง เพราะเป็นตัวหลักของเกม)
 * เพิ่มสายพันธุ์ใหม่ = เพิ่มจานสีใน skins.js แล้วเพิ่มบรรทัดที่นี่
 */
export const BREEDS = [
  { id: 'tabby', w: 35, tier: 'common' },
  { id: 'midnight', w: 30, tier: 'common' },
  { id: 'grey', w: 20, tier: 'uncommon' },
  { id: 'snow', w: 10, tier: 'rare' },
  { id: 'siamese', w: 5, tier: 'rare' },
  // แมวแบบใหม่ (ลายเส้นใหม่ CAT2_BREEDS) — เปิดให้สุ่มออกจากกล่องแล้ว (ผู้ใช้ 30 พ.ย. · เดิม w 0 ได้แค่ปุ่มเสก)
  //   ตัวละ w 2 (หายากกว่าวิเชียรมาศ) → รวม 12 ตัวราว 19% ของกล่อง · ตัวละ ~1.6% · ปรับรายตัวได้ที่ w
  { id: 'pearl', w: 2, tier: 'rare' },
  { id: 'calico', w: 2, tier: 'rare' },
  { id: 'konja', w: 2, tier: 'rare' },
  { id: 'wilat', w: 2, tier: 'rare' },
  { id: 'supha', w: 2, tier: 'rare' },
  { id: 'korat', w: 2, tier: 'rare' },
  { id: 'salid', w: 2, tier: 'rare' },
  { id: 'tortie', w: 2, tier: 'rare' },
  { id: 'cow', w: 2, tier: 'rare' },
  { id: 'manee', w: 2, tier: 'rare' },
  { id: 'somsa', w: 2, tier: 'rare' },
  { id: 'suea', w: 2, tier: 'rare' },
];

/**
 * ความต้องการสี่อย่าง ลดลงต่อชั่วโมงเท่าไหร่ (เต็ม 100)
 *   food   หิวจากอิ่มจนหมดในแปดชั่วโมง = ให้อาหารวันละสองสามมื้อพอ ไม่ต้องเฝ้า
 *   sleep  ราวสิบหกชั่วโมง
 *   clean  อาบน้ำวันละครั้งก็เหลือ
 *   fun    ราวสิบชั่วโมง
 */
export const NEEDS = {
  food: { perHour: 12.5 },
  sleep: { perHour: 6 },
  clean: { perHour: 3.5 },
  fun: { perHour: 10 },
  // กระหายเร็วกว่าหิวนิดหน่อย — ดื่มน้ำฟรี จึงแวะมาให้น้ำได้บ่อย ๆ
  water: { perHour: 14 },
};
export const NEED_KEYS = ['food', 'water', 'sleep', 'clean', 'fun'];

/**
 * การดูแลสี่อย่าง
 *   need   ความต้องการที่เติมให้เต็ม
 *   below  ต้องลดลงต่ำกว่านี้ก่อนถึงจะได้ EXP — กดรัว ๆ ตอนอิ่มอยู่แล้วไม่ได้อะไร
 *   exp    EXP ต่อครั้ง (ก่อนติดเพดานรายวัน)
 */
export const ACTIONS = {
  feed: { need: 'food', below: 75, exp: 15 },
  play: { need: 'fun', below: 75, exp: 15 },
  bathe: { need: 'clean', below: 60, exp: 20 },
  sleep: { need: 'sleep', below: 60, exp: 10 },
  // ดื่มน้ำ — ฟรี ไม่มีของให้เลือก (ชามน้ำมีน้ำอยู่ตลอด) EXP น้อยกว่าให้อาหารเพราะไม่ต้องจ่าย
  drink: { need: 'water', below: 75, exp: 10 },
};

/**
 * อาหาร — ซื้อด้วยทองตอนให้ ไม่มีของค้างในกระเป๋า
 * ของแพงได้ความผูกพันกับท่าดีใจมากกว่า แต่ EXP เท่ากันทุกจาน
 * (ถ้าของแพงโตเร็วขึ้น มันคือยาเร่งแบบแอบ ๆ ซึ่งตกลงกันไว้ว่าไม่มี)
 */
export const FOODS = [
  { id: 'kibble', name: 'ข้าวเม็ดกรุบกรอบ', price: 100, aff: 1 },
  { id: 'fish', name: 'ปลาทูนึ่ง', price: 400, aff: 3 },
  { id: 'salmon', name: 'แซลมอนชิ้นโต', price: 900, aff: 5 },
];

/** ของเล่น — ซื้อครั้งเดียวใช้ได้ตลอด ลูกไหมพรมมีให้ตั้งแต่แรก */
export const TOYS = [
  { id: 'yarn', name: 'ลูกไหมพรม', price: 0, aff: 1 },
  { id: 'feather', name: 'ไม้ตกแมว', price: 1500, aff: 2 },
  { id: 'ball', name: 'บอลกระดิ่ง', price: 2500, aff: 3 },
  { id: 'mouse', name: 'หนูของเล่น', price: 4000, aff: 4 },
];

// ── สมุดจดการเลี้ยง (ผู้ใช้ 30 พ.ย. 2026 · GAME_PLAN.md ข้อ 13 พรติดตัวน้อง) ──
// จดว่าน้องถูกเลี้ยงแบบไหนกี่ครั้ง ต่อตัว (cat.log) — อนาคตใช้ถ่วงน้ำหนักสุ่มพรติดตัวตอนสรุปแรงค์
// ตอนนี้จดอย่างเดียว ยังไม่มีอะไรอ่าน/แสดง (ผู้เล่นไม่เห็นความต่าง)
//   feed ป้อนอาหาร · drink น้ำ · play เล่นของเล่น · game มินิเกมด้วยกัน · bathe อาบน้ำ · sleep พาเข้านอน · pet ลูบหัว
// นับเฉพาะครั้งที่ "มีความหมาย": ดูแลตอนน้องต้องการจริง (ต่ำกว่าเกณฑ์ ACTIONS.below) · ลูบเฉพาะครั้งที่ได้ความผูกพัน (วันละ PET_AFF_DAY)
//   → กดรัว ๆ ตอนอิ่ม/สะอาดแล้วไม่ได้แต้ม · นับได้ตลอด 24 ชั่วโมง (ผู้ใช้ 3 ธ.ค. 2026 เลิกกฎกลางคืน 22:00–07:00 ไม่นับ)
//   วันของการเลี้ยง = ตัดเที่ยงคืนเวลาไทย (clock.js dayKey) — ข้ามเที่ยงคืนเมื่อไร = ขึ้นวันใหม่
// ส่งต่อน้องเด็ก = บ้านใหม่สร้างตัวใหม่จากสำเนา (receiveCat) สมุดเริ่มว่าง = รีเซ็ตตามกฎ (ผู้ใช้ 30 พ.ย.)
export const CARE_LOG_KEYS = ['feed', 'drink', 'play', 'game', 'bathe', 'sleep', 'pet'];
function noteCare(cat, kind) {
  if (!cat.log || typeof cat.log !== 'object') cat.log = {};
  cat.log[kind] = (cat.log[kind] || 0) + 1;
}
/** สมุดจดการเลี้ยงของน้อง (สำเนา · ทุกช่องมีค่า) */
export const careLogOf = (cat) => Object.fromEntries(CARE_LOG_KEYS.map((k) => [k, Math.max(0, Number(cat?.log?.[k]) || 0)]));

/** แตะลูบน้องได้ความผูกพันวันละไม่เกินเท่านี้ (ลูบได้ไม่จำกัด แค่ไม่นับเพิ่ม) */
const PET_AFF_DAY = 5;
export const AFF_MAX = 100;

// ── การพบกล่อง ──
/** เลเวลผู้เล่นที่เริ่มเจอกล่อง — กล่องแรกการันตีตอนถึงเลเวลนี้ (น้องส้มพาไปเจอ) */
export const FIND_LEVEL = 5;
/** โอกาสต่อรอบ — วันละ 5-10 รอบ = เจอราวทุก 3-5 วัน */
const FIND_CHANCE = 1 / 30;
/** วิ่งครบเท่านี้รอบแล้วยังไม่เจอ รอบถัดไปเจอแน่นอน กันคนที่ดวงไม่ดีจริง ๆ */
const FIND_PITY = 40;

/** ชื่อแนะนำตอนตั้งชื่อน้อง (ปุ่มสุ่มชื่อ) */
export const NAME_IDEAS = [
  'มะลิ', 'โมจิ', 'ข้าวปั้น', 'ถั่วแดง', 'ขนมปัง', 'ส้มโอ', 'มะพร้าว', 'ไข่ตุ๋น',
  'บัวลอย', 'น้ำผึ้ง', 'เมฆ', 'ดาว', 'ลูกชุบ', 'ทองหยิบ', 'มินต์', 'โกโก้',
  'ชาไทย', 'ซูชิ', 'วาฟเฟิล', 'พุดดิ้ง', 'นมเย็น', 'ข้าวตู', 'กะทิ', 'เผือก',
];

// ─────────────────────────────────────────────────────────────
// ที่เก็บ
// ─────────────────────────────────────────────────────────────

const PREF = 'cats';
const WIPE = 'v2';   // เปลี่ยนค่านี้ = ล้างรอบใหม่

function blank() {
  // got = การ์ดขาเข้าที่รับน้องเข้าบ้านไปแล้ว กันรับซ้ำ (เช่นส่งน้องตัวนั้นต่อไปอีกทอด แล้วซิงก์การ์ดเดิมเจออีก)
  // wipe = รอบล้างน้องรุ่นเก่าที่ผ่านแล้ว (settleCatsFor) — ข้อมูลใหม่เอี่ยมถือว่าผ่านแล้ว ไม่ต้องล้าง
  return { v: 1, list: [], finds: { since: 0, day: '', total: 0 }, toys: ['yarn'], got: [], adopt: { day: '', n: 0 }, wipe: WIPE };
}

/** อ่านก้อนข้อมูล — ทุกช่องที่หายหรือพังถูกเติมค่าตั้งต้น ไม่ปล่อยให้หน้าจอพังเพราะข้อมูลเก่า */
function load() {
  const raw = loadPref(PREF, null);
  const st = blank();
  if (!raw || typeof raw !== 'object') return st;
  if (Array.isArray(raw.list)) st.list = raw.list.filter((c) => c && c.id && c.breed).map(fixCat);
  if (raw.finds && typeof raw.finds === 'object') st.finds = { ...st.finds, ...raw.finds };
  if (Array.isArray(raw.toys)) st.toys = [...new Set(['yarn', ...raw.toys])];
  if (Array.isArray(raw.got)) st.got = raw.got.filter((x) => typeof x === 'string').slice(-200);
  st.wipe = typeof raw.wipe === 'string' ? raw.wipe : '';   // ข้อมูลเก่าไม่มีช่องนี้ = ยังไม่ได้ล้าง
  if (raw.adopt && typeof raw.adopt === 'object') st.adopt = { day: String(raw.adopt.day || ''), n: Math.max(0, Number(raw.adopt.n) || 0) };
  return st;
}

/** สายพันธุ์ที่เพศตายตัว (ผู้ใช้ 5 ธ.ค. 2026: "ไข่มุก" ขาวมุกเป็นตัวเมียเสมอ) — น้องเก่าที่สุ่มผิดแก้ตอนโหลด */
export const BREED_SEX = { pearl: 'f' };
function fixCat(c) {
  const t = now();
  const need = {};
  for (const k of NEED_KEYS) {
    const v = c.need?.[k];
    need[k] = Array.isArray(v) && v.length === 2 ? [Number(v[0]) || 0, Number(v[1]) || t] : [70, t];
  }
  return {
    ...c,
    exp: Math.max(0, Number(c.exp) || 0),
    aff: Math.max(0, Math.min(AFF_MAX, Number(c.aff) || 0)),
    ...(BREED_SEX[c.breed] ? { sex: BREED_SEX[c.breed] } : {}),
    state: c.state === 'grown' ? 'grown' : 'room',   // 'wait' / 'foster' ของเดิม (เลิกแล้ว 3 ธ.ค. 2026) = อยู่ในห้อง
    card: c.card && typeof c.card === 'object' && c.card.id ? c.card : null,
    need,
    ...(c.log ? { log: careLogOf(c) } : {}),
  };
}

let state = load();

function save() {
  savePref(PREF, state);
}

/** ข้อมูลอาจถูกเทลงมาใหม่จากคลาวด์ (เข้าบัญชีอื่น) — หน้าจอเรียกก่อนเปิดห้องทุกครั้ง */
export function reloadCats() {
  state = load();
  applyOwner();
}

// ── น้องรุ่นเก่าก่อนมีแรงค์/พรติดตัว (ผู้ใช้ 6 ธ.ค. 2026: ทุกตัวต้องเป็นหน้าแบบใหม่) ──
//   ไอดี dev (ZRTKTQD8) = น้องโตที่ยังไม่มีแรงค์ → สรุปแรงค์ + สุ่มพรให้ย้อนหลัง (ไม่มีพิธีฉลอง) · ตัวที่มีพรตัวอย่างอยู่แล้ว (keep) ไม่แตะ
//   ไอดีอื่น = ลบน้องทั้งหมดครั้งเดียว (ลูกแมว + น้องโต · แมวส้มตัวหลักไม่ได้อยู่ในรายการนี้) แล้วจด wipe ไว้ ไม่ลบซ้ำ
//   ทำเฉพาะตอนรู้ไอดีจากคลาวด์แน่ ๆ แล้ว (main.js เรียกหลังอ่านรหัสเพื่อน) — ไม่รู้ไอดี/ออฟไลน์ = ไม่ทำอะไร
const DEV_CODE = 'ZRTKTQD8';
let owner = null;
/** code = รหัสเพื่อนของบัญชีนี้ · keep(cat) = ตัวที่ไม่ต้องสุ่มให้ (มีพรอยู่แล้ว) · คืน true ถ้าข้อมูลเปลี่ยน */
export function settleCatsFor(code, keep = () => false) {
  if (!code) return false;
  owner = { code, keep };
  return applyOwner();
}
function applyOwner() {
  if (!owner) return false;
  let changed = false;
  if (owner.code === DEV_CODE) {
    for (const c of state.list) {
      if (c.state !== 'grown' || owner.keep(c)) continue;
      // ผู้ใช้ 6 ธ.ค. (รอบ 2): ตัวที่สุ่มย้อนหลังได้ C หมด (ไม่มีประวัติเลี้ยง) → สุ่มแรงค์คละ C–SS+ ให้เห็นหลายแบบ · retro = สุ่มแล้ว ไม่สุ่มซ้ำ
      const old = !c.rank || (!c.retro && (!c.grownAt || !c.trait?.at || c.trait.at - c.grownAt > 60000));   // สรุปตอนโตจริง = เวลาเดียวกับ grownAt · น้องรุ่นแรกไม่มี grownAt = สุ่มย้อนหลังแน่ ๆ
      if (!old) continue;
      c.rank = RANKS[Math.floor(Math.random() * RANKS.length)];
      c.trait = { ...rollTrait(careLogOf(c), c.rank), at: now() };
      c.retro = 1;
      delete c.party;
      changed = true;
    }
  } else if (state.wipe !== WIPE) {
    state.list = [];
    state.wipe = WIPE;
    changed = true;
  }
  if (changed) save();
  return changed;
}

// ─────────────────────────────────────────────────────────────
// อ่าน
// ─────────────────────────────────────────────────────────────

export const allCats = () => state.list.slice();
export const roomCats = () => state.list.filter((c) => c.state === 'room');
export const grownCats = () => state.list.filter((c) => c.state === 'grown');
export const catById = (id) => state.list.find((c) => c.id === id) || null;
export const ownsToy = (id) => state.toys.includes(id);
export const breedOf = (id) => BREEDS.find((b) => b.id === id) || BREEDS[0];

/** ห้องเลี้ยงเต็ม (น้องที่ยังไม่โตครบ 5 ตัว) — รับน้องใหม่ไม่ได้ทุกทาง: โหมดบอส / รับจากผู้เล่นอื่น */
export function homeFull() {
  return roomCats().length >= ROOM_SLOTS;
}
/** โหมดบอสรายสัปดาห์ (ที่ได้น้องใหม่) ยังล็อกอยู่ไหม — ห้องเต็มต้องรอน้องโตสรุปแรงค์ให้เหลือ 4 ตัวก่อน */
export const bossBlocked = () => homeFull();
/** วันนี้รับน้องจากผู้เล่นอื่นได้อีกไหม (วันละ ADOPT_PER_DAY ตัว) */
export function canAdoptToday() {
  return state.adopt.day !== dayKey() || state.adopt.n < ADOPT_PER_DAY;
}
/** จดว่าวันนี้กดรับน้องจากผู้เล่นอื่นแล้ว (เรียกตอนกดรับการ์ดสำเร็จ) */
export function noteAdopt() {
  const d = dayKey();
  state.adopt = { day: d, n: (state.adopt.day === d ? state.adopt.n : 0) + 1 };
  save();
}

/** ค่าความต้องการ ณ ตอนนี้ (0-100) */
export function needNow(cat, key, t = now()) {
  const [v, at] = cat.need[key];
  const hours = Math.max(0, t - at) / 3600000;
  // อาบด้วยสบู่เหลว / แชมพูหอมขวดเก่า (หน้าอาบน้ำ town/bath/) = สะอาดนานขึ้นเท่าตัวจนกว่าจะอาบครั้งถัดไป
  const rate = NEEDS[key].perHour * (key === 'clean' && cat.cleanSlow ? 0.5 : 1);
  return Math.max(0, Math.min(100, v - hours * rate));
}

/** อารมณ์รวม = ค่าเฉลี่ยของสี่อย่าง — ต่ำกว่า 30 = เศร้า ได้ EXP ครึ่งเดียว */
export function moodOf(cat, t = now()) {
  let sum = 0;
  for (const k of NEED_KEYS) sum += needNow(cat, k, t);
  return sum / NEED_KEYS.length;
}
/**
 * เศร้าไหม — อารมณ์รวมต่ำกว่า 30 และ "ไม่ได้รับการดูแลมาสักพัก"
 * ดูแลอย่างใดอย่างหนึ่ง (ให้อาหาร เล่น อาบน้ำ พานอน ลูบ) = หายเศร้าทันที อยู่ได้ COMFORT_H ชั่วโมง
 * เดิมดูแค่ค่าเฉลี่ย เติมให้หนึ่งอย่างจากห้าอย่างยังไม่พ้น 30 น้องจึงหน้าเศร้าค้างทั้งที่เพิ่งเล่นด้วย
 */
const COMFORT_H = 3;
export const isSad = (cat, t = now()) =>
  moodOf(cat, t) < 30 && !(cat.caredAt && t - cat.caredAt < COMFORT_H * 3600000);

export function levelOf(cat) {
  let lv = 1;
  while (lv < GROWN_LV && cat.exp >= LV_EXP[lv + 1]) lv++;
  return lv;
}

/** หลอด EXP ของเลเวลปัจจุบัน */
export function expInfo(cat) {
  const lv = levelOf(cat);
  if (lv >= GROWN_LV) return { lv, into: 1, need: 1, ratio: 1, maxed: true };
  const from = LV_EXP[lv];
  const need = LV_EXP[lv + 1] - from;
  const into = cat.exp - from;
  return { lv, into, need, ratio: into / need, maxed: false };
}

/** EXP ที่ยังได้อีกวันนี้ */
export function expLeftToday(cat) {
  // = ช่องที่ยังเหลือในรายการวันนี้ × TICK_EXP (ครบรายการ = วันนี้โตเต็มที่แล้ว)
  const c = dayChecklist(cat);
  return Math.round((c.total - c.ticks) * TICK_EXP);
}

/**
 * วัยของน้องตามเลเวล — หน้าตาเปลี่ยนเป็นช่วง ๆ ไม่ใช่ค่อย ๆ โตทีละนิด
 *   baby   Lv1-2  ลูกแมว: ตัวกลมป้อม หัวโตมาก ตาโต หูเล็กมน ขาสั้น หางสั้น มีขนปุยบนหัว
 *   young  Lv3-4  วัยรุ่น: ตัวยืด ขายาวขึ้น หูใหญ่ (แมววัยรุ่นจริงหูโตกว่าตัว)
 *   null   Lv5    โตเต็มวัย หน้าตาเดียวกับแมวทุกตัวในเกม
 * วาดจากโมเดลเดียวกันทุกวัย (ดู s.age ใน render/entities.js) น้องจึงใส่ชุด ทำท่า
 * และเปลี่ยนสีได้ทุกเลเวล โดยไม่ต้องมีภาพแยก
 */
export function ageOf(lv) {
  if (lv <= 2) return 'baby';
  if (lv < GROWN_LV) return 'young';
  return null;
}

/** ขนาดตัวเทียบตัวโตเต็มวัย ตามวัย */
export function sizeOf(lv) {
  const age = ageOf(lv);
  return age === 'baby' ? 0.62 : age === 'young' ? 0.82 : 1;
}

/** ความผูกพันเป็นหัวใจ 0-5 ดวง */
export const heartsOf = (cat) => Math.floor((cat.aff || 0) / (AFF_MAX / 5));

// ─────────────────────────────────────────────────────────────
// ดูแล
// ─────────────────────────────────────────────────────────────

/**
 * ทำได้ไหม และถ้าทำแล้วจะได้ EXP ไหม
 * กดได้เสมอ (น้องชอบให้ดูแล) แต่ EXP นับเฉพาะตอนที่ความต้องการลดลงจริง
 */
export function careInfo(cat, act, t = now()) {
  const a = ACTIONS[act];
  const v = needNow(cat, a.need, t);
  const wants = v < a.below;
  return { value: v, wants, full: v >= 99, expLeft: expLeftToday(cat) };
}

/**
 * ดูแลหนึ่งครั้ง — ไม่หักทองในนี้ (เรื่องเงินเป็นของ gacha.js ที่เดียว ผู้เรียกหักเอง)
 * @param extra.aff ความผูกพันที่ได้จากของที่ใช้ (อาหาร/ของเล่น)
 * คืน { exp, aff, before, after, grew } — grew = เพิ่งถึง Lv5 ต้องฉลองแล้วย้ายไปหน้าแรก
 */
export function care(id, act, extra = {}) {
  const cat = catById(id);
  const a = ACTIONS[act];
  if (!cat || !a || cat.state !== 'room') return null;
  const t = now();
  const today = dayKey(t);
  const before = levelOf(cat);

  let exp = 0, star = false, counted = false;
  if (needNow(cat, a.need, t) < a.below) {
    noteCare(cat, act, t);
    ({ exp, star, counted } = tick(cat, act, today));
  }
  cat.need[a.need] = [100, t];
  if (act === 'bathe') cat.cleanSlow = !!extra.shampoo;   // แชมพูหอม = ความสะอาดลดช้าลงครึ่งหนึ่ง (needNow) · อาบธรรมดา = กลับเป็นปกติ
  cat.caredAt = t;   // หายเศร้าทันที (ดู isSad)

  const aff = Math.min(AFF_MAX - cat.aff, (extra.aff || 1));
  cat.aff += aff;

  const after = levelOf(cat);
  save();
  return { exp, aff, before, after, grew: after >= GROWN_LV && before < GROWN_LV, star, counted };
}

/** เล่นมินิเกมด้วยกัน = หายเหงาทันที (แม้รอบนั้นไม่ได้รางวัล) — ดู isSad · นับช่องมินิเกมในรายการประจำวัน (เป็นงานแล้ว 4 ธ.ค.) */
export function cheerCat(id) {
  const cat = catById(id);
  if (!cat) return;
  cat.caredAt = now();
  if (cat.state === 'room') { noteCare(cat, 'game', cat.caredAt); tick(cat, 'game'); }
  save();
}

/**
 * ลูบตัวน้อง — ได้ความผูกพันนิดหน่อย วันละไม่เกิน PET_AFF_DAY · 3 ครั้งแรกของวันนับเข้ารายการประจำวัน
 * คืน { aff, star, counted } (เดิมคืนเลข 0/1 — ผู้เรียกเดิมใช้แค่ truthy: ได้ความผูกพันไหม → ใช้ .aff)
 */
export function petCat(id) {
  const cat = catById(id);
  const out = { aff: 0, star: false, counted: false };
  if (!cat) return out;
  const today = dayKey();
  cat.caredAt = now();   // ลูบแล้วหายเหงา (ดู isSad)
  if (cat.state === 'room' && DAY_GOALS.pet && todayOf(cat, today).pet < DAY_GOALS.pet) {   // ลูบหัวไม่เป็นงานของวันแล้ว (4 ธ.ค.) — เหลือไว้เผื่อเปิดกลับ
    const r = tick(cat, 'pet', today);
    out.star = r.star; out.counted = r.counted;
  }
  if (cat.petDay !== today) { cat.petDay = today; cat.petToday = 0; }
  if (cat.petToday < PET_AFF_DAY && cat.aff < AFF_MAX) {
    cat.petToday++;
    cat.aff++;
    out.aff = 1;
    if (cat.state === 'room') noteCare(cat, 'pet', cat.caredAt);
  }
  save();
  return out;
}

// ─────────────────────────────────────────────────────────────
// รายการประจำวัน (ดูหัวข้อ DAY_GOALS ด้านบน)
// ─────────────────────────────────────────────────────────────

/** ตัวนับของวันนี้ (วันเก่า = เริ่มใหม่ทุกช่องเป็น 0) — แก้ cat.today ในตัว */
function todayOf(cat, d = dayKey()) {
  if (!cat.today || cat.today.d !== d) {
    cat.today = { d };
    for (const k of [...DAY_KEYS, ...Object.keys(DAY_BONUS)]) cat.today[k] = 0;
  }
  return cat.today;
}

/** นับหนึ่งช่อง (ถ้ายังไม่เต็มรายการ) → { exp, star, counted } · star = เพิ่งครบรายการวันนี้ (ได้ดาว) */
function tick(cat, kind, d = dayKey()) {
  const T = todayOf(cat, d);
  const goal = DAY_GOALS[kind] ?? DAY_BONUS[kind] ?? 0;
  if (!goal || T[kind] >= goal) return { exp: 0, star: false, counted: false };
  const was = dayDone(T);
  T[kind]++;
  let exp = 0;
  if (DAY_GOALS[kind] && levelOf(cat) < GROWN_LV) {
    exp = Math.min(TICK_EXP, LV_EXP[GROWN_LV] - cat.exp);
    cat.exp += exp;
  }
  const star = !was && dayDone(T);
  // บันทึกรายวัน (พิธีสรุปแรงค์ · 4 ธ.ค. 2026): cat.days[วัน] = บิต 1 ได้ดาว · 2 เล่นมินิเกมโบนัส — ไว้โชว์ปฏิทิน + คิด SS+
  if (star || (DAY_BONUS[kind] && T[kind] >= DAY_BONUS[kind])) {
    if (!cat.days || typeof cat.days !== 'object') cat.days = {};
    cat.days[d] = (cat.days[d] || 0) | (star ? 1 : 0) | (DAY_BONUS[kind] ? 2 : 0);
  }
  if (star) {
    cat.stars = (cat.stars || 0) + 1;
    cat.starDay = d;
    // หน้าจอไหนเปิดอยู่ก็ฉลองได้ (ห้องในเมือง town/main.js ฟังอยู่) — ส่งหลังบันทึกเสร็จ
    if (typeof window !== 'undefined') setTimeout(() => window.dispatchEvent(new CustomEvent('cat-daystar', { detail: { id: cat.id } })), 0);
  }
  return { exp, star, counted: true };
}

const dayDone = (T) => DAY_KEYS.every((k) => (T[k] || 0) >= DAY_GOALS[k]);

/**
 * รายการวันนี้ของน้อง (อ่านอย่างเดียว ไม่บันทึก)
 * → { rows: [{ key, done, goal, bonus }], left: [{ key, n }], done, ticks, total }
 *   left = ช่องที่ยังขาด (ไม่รวมโบนัส) เรียงตามลำดับรายการ
 */
export function dayChecklist(cat, d = dayKey()) {
  const T = cat?.today?.d === d ? cat.today : {};
  const rows = [
    ...DAY_KEYS.map((key) => ({ key, done: Math.min(T[key] || 0, DAY_GOALS[key]), goal: DAY_GOALS[key], bonus: false })),
    ...Object.keys(DAY_BONUS).map((key) => ({ key, done: Math.min(T[key] || 0, DAY_BONUS[key]), goal: DAY_BONUS[key], bonus: true })),
  ];
  const left = rows.filter((r) => !r.bonus && r.done < r.goal).map((r) => ({ key: r.key, n: r.goal - r.done }));
  const ticks = rows.reduce((n, r) => n + (r.bonus ? 0 : r.done), 0);
  return { rows, left, done: !left.length, ticks, total: DAY_TICKS };
}

/** วันนี้ดูแลน้องตัวนี้ครบรายการแล้วหรือยัง (น้องโตแล้ว = ถือว่าครบ ไม่ต้องดูแล) */
export const dayDoneOf = (cat) => cat?.state !== 'room' || dayChecklist(cat).done;

/** จำนวนน้องในห้องที่วันนี้ยังดูแลไม่ครบ (จุดแดงที่ปุ่มบ้านน้อง) */
export const careDueCount = () => roomCats().filter((c) => !dayChecklist(c).done).length;

/** อีกกี่วันจะโต (ดูแลครบทุกวัน) — ปัดขึ้น · โตแล้ว = 0 */
export function daysToGrow(cat) {
  if (!cat || levelOf(cat) >= GROWN_LV) return 0;
  return Math.max(1, Math.ceil((LV_EXP[GROWN_LV] - cat.exp) / DAY_EXP_CAP - 1e-9));
}

// ── ยาเร่งโต (ผู้ใช้ตกลง 3 ธ.ค. · ทำ 4 ธ.ค. 2026) ──
// ใช้ได้ 1 ขวดต่อน้อง 1 ตัว (ตัวใหม่ใช้ได้อีก · ส่งต่อน้อง = บ้านใหม่สร้างตัวใหม่ ใช้ได้ใหม่) · โตขึ้นทันที 2 วัน (5 → เร็วสุด 3 วัน)
// ไม่นับเป็นวันดูแล ไม่ได้ดาว ไม่มีผลกับแรงค์ (แรงค์คิดจากสัดส่วนวันที่ได้ดาว) — ซื้อได้แค่เวลา
// ซื้อด้วยทองในเกมเท่านั้น (ร้าน "ยา & ดูแล" / เหมียวช็อป — รอบเวลาขายอยู่ใน shop.js GROW_SALE)
export const POTION_DAYS = 2;
/** ใช้ยาเร่งโตกับน้องตัวนี้ได้ไหม → '' = ได้ · ไม่ได้ = ข้อความบอกเหตุผล */
export function potionBlock(cat) {
  if (!cat || cat.state !== 'room') return 'น้องโตแล้ว';
  if (cat.potion) return 'น้องตัวนี้ใช้ยาเร่งโตไปแล้ว (ตัวละ 1 ขวด)';
  if (levelOf(cat) >= GROWN_LV) return 'น้องโตแล้ว';
  return '';
}
/** ใช้ยาเร่งโต (ผู้เรียกหักขวดจากกระเป๋าก่อน) → { before, after, grew, days } | null */
export function usePotion(id) {
  const cat = catById(id);
  if (potionBlock(cat)) return null;
  const before = levelOf(cat);
  cat.exp = Math.min(LV_EXP[GROWN_LV], cat.exp + POTION_DAYS * DAY_EXP_CAP);
  cat.potion = dayKey();
  const after = levelOf(cat);
  save();
  return { before, after, grew: after >= GROWN_LV && before < GROWN_LV, days: daysToGrow(cat) };
}

const dayNum = (ms) => Math.floor((ms + 7 * 3600 * 1000) / 86400000);   // เลขวันตามเวลาไทย (ชุดเดียวกับ dayKey)
/** วันที่เริ่มมีระบบดาว (4 ธ.ค. 2026 00:00 เวลาไทย) — น้องที่มาก่อนนับวันตั้งแต่วันนี้ ไม่งั้นวันก่อนมีระบบ (เก็บดาวไม่ได้) จะถูกนับเป็นวันไม่ได้ดาว */
const STAR_START = Date.UTC(2026, 11, 3, 17);
/** ดาวการเลี้ยง: { stars, days } — days = จำนวนวันที่น้องอยู่กับเรา (นับวันนี้ด้วย · น้องโตแล้วนับถึงวันที่โต · เริ่มนับไม่ก่อน STAR_START)
 *  ใช้คิดความพอใจ/แรงค์เท่านั้น — ห้ามโชว์ตัวเลขดาว/วันให้ผู้เล่นเห็น (ผู้ใช้ 4 ธ.ค.: แรงค์เก็บเป็นความลับ โชว์แค่ป้ายความพอใจ) */
export function starInfo(cat) {
  const end = cat?.state === 'grown' && cat.grownAt ? cat.grownAt : now();
  const from = cat?.foundAt ? Math.max(cat.foundAt, STAR_START) : 0;
  const days = from ? Math.max(1, dayNum(end) - dayNum(from) + 1) : 1;
  return { stars: cat?.stars || 0, days };
}
/** ความพอใจของน้อง (คลุม ๆ ไม่เฉลยแรงค์) — สัดส่วนวันที่ได้ดาว จากวันที่จบไปแล้ว (วันนี้ยังไม่จบ = ไม่นับถ้ายังไม่ครบ)
 *  ใช้ทั้งในบ้านน้อง (town/today-card.js · สมุดลูกแมว) และหน้าดูลูกแมวในคลังน้อง (main.js) — ย้ายมาจาก today-card 5 ธ.ค. 2026 */
export function moodOfStars(cat, chk = dayChecklist(cat)) {
  const { stars, days } = starInfo(cat);
  const ended = days - 1 + (chk.done ? 1 : 0);
  if (ended < 1) return { txt: 'เพิ่งมาอยู่ด้วยกัน', cls: 'new' };
  const r = stars / ended;
  if (r >= 0.85) return { txt: 'มีความสุขมาก', cls: 'great' };
  if (r >= 0.6) return { txt: 'พอใจ', cls: 'good' };
  if (r >= 0.35) return { txt: 'เฉย ๆ', cls: 'ok' };
  return { txt: 'อยากให้มาหาบ่อย ๆ', cls: 'low' };
}
/**
 * ข้อมูลสรุปแรงค์ของน้อง (พิธีฉลองน้องโต · rank.js rankFor) → { stars, days, hearts, bonus, list: [{ d, star, bonus }], potion }
 *   list = ทุกวันตั้งแต่เริ่มนับ (STAR_START/foundAt) ถึงวันที่โต · hearts = ความผูกพันตอนโต (เต็ม 5 + ครบทุกวัน = SS+ · ผู้ใช้ 4 ธ.ค.)
 *   bonus = ของเดิม (มินิเกมโบนัส — เลิกแล้ว ไม่ใช้ตัดสิน)
 *   ใช้ cat.stars เป็นหลัก (น้องที่ได้ดาวก่อนมีบันทึกรายวัน cat.days ยังนับครบ) — รายวันใช้แค่วาดปฏิทิน
 */
export function rankReview(cat) {
  const { stars, days } = starInfo(cat);
  const from = cat?.foundAt ? Math.max(cat.foundAt, STAR_START) : now();
  const D = cat?.days || {};
  const list = [];
  for (let i = 0; i < days; i++) {
    const d = dayKey(from + i * 86400000);
    const v = D[d] || 0;
    list.push({ d, star: !!(v & 1), bonus: !!(v & 2) });
  }
  // ดาวที่ได้ก่อนมีบันทึกรายวัน: เติมดาวให้วันแรก ๆ ที่ยังว่างจนเท่ายอดรวม (ปฏิทินตรงกับยอด)
  let miss = stars - list.filter((x) => x.star).length;
  for (const x of list) { if (miss <= 0) break; if (!x.star) { x.star = true; miss--; } }
  const bonus = list.filter((x) => x.star && x.bonus).length;
  return { stars: Math.min(stars, days), days, hearts: cat ? heartsOf(cat) : 0, bonus, list, potion: !!cat?.potion };
}

// ─────────────────────────────────────────────────────────────
// ชามอาหาร (ห้องเลี้ยงแบบใหม่ในปราสาท — town/feed/ · ผู้ใช้ 15 พ.ย. 2026)
//   ชาม 5 ใบ ใบละตัว ผูกถาวร (cat.bowl = ลำดับชาม 0–4) — น้องเข้าห้องใหม่ได้ชามว่างใบแรก · ออกจากห้อง = ชามว่าง
//   เทอาหาร = ดูแลแบบให้อาหาร (care 'feed' — EXP/ความผูกพันตามเดิม) + อาหารค้างในชาม (cat.dish) จนน้องเดินมากิน
// ─────────────────────────────────────────────────────────────
export const BOWL_MAX = 5;

/** ชามของน้องในห้องทุกตัว — ตัวที่ยังไม่มีชามได้ใบว่างที่เลขน้อยสุด · คืน array ยาว BOWL_MAX (cat | null) */
export function bowlCats() {
  const out = Array(BOWL_MAX).fill(null);
  const room = roomCats();
  let changed = false;
  for (const c of room) {
    if (Number.isInteger(c.bowl) && c.bowl >= 0 && c.bowl < BOWL_MAX && !out[c.bowl]) out[c.bowl] = c;
    else c.bowl = null;
  }
  for (const c of room) {
    if (c.bowl != null) continue;
    const i = out.indexOf(null);
    if (i < 0) break;
    c.bowl = i; out[i] = c; changed = true;
  }
  if (changed) save();
  return out;
}
/** ลำดับชามของน้องตัวนี้ (null = ไม่มีชาม) */
export function bowlOf(cat) {
  const i = bowlCats().indexOf(catById(cat?.id));
  return i < 0 ? null : i;
}
/** อาหารที่เทค้างไว้ในชาม (น้องยังกินไม่หมด) — { food, at } | null */
export const dishOf = (cat) => (cat?.dish && !cat.dish.eaten ? cat.dish : null);

/** เทอาหารลงชามของน้อง: นับเป็นการให้อาหาร (care) + อาหารค้างในชามรอน้องมากิน · คืนผลของ care() */
export function pourBowl(id, food, aff = 1) {
  const res = care(id, 'feed', { aff });
  const cat = catById(id);
  if (!res || !cat) return res;
  cat.dish = { food, at: now(), eaten: false };
  save();
  return res;
}
/** น้องกินอาหารในชามหมดแล้ว */
export function eatDish(id) {
  const cat = catById(id);
  if (!cat?.dish || cat.dish.eaten) return;
  cat.dish.eaten = true;
  save();
}

/** ชื่อน้องยาวได้ไม่เกินเท่านี้ (นับทุกตัว สระ/วรรณยุกต์ด้วย) — ช่องตั้งชื่อทุกที่ใช้ค่านี้ */
export const CAT_NAME_MAX = 16;
export function renameCat(id, name) {
  const cat = catById(id);
  const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, CAT_NAME_MAX);
  if (!cat || !clean) return false;
  cat.name = clean;
  save();
  return true;
}

/** ได้ของเล่นชิ้นใหม่ (หักทองแล้วจากผู้เรียก) */
export function unlockToy(id) {
  if (!TOYS.some((x) => x.id === id) || ownsToy(id)) return;
  state.toys.push(id);
  save();
}

/** ย้ายน้องที่ถึง Lv5 ไปหน้าแรก (ห้องว่างหนึ่งช่อง) · คืน true ถ้าย้ายจริง */
export function graduate(id) {
  const cat = catById(id);
  if (!cat || levelOf(cat) < GROWN_LV || cat.state === 'grown') return false;
  cat.state = 'grown';
  cat.grownAt = now();
  sealRank(cat);
  save();
  return true;
}

// ── สรุปแรงค์ + พรติดตัวตอนโต (พิธีฉลองน้องโต · ผู้ใช้สั่งต่อเข้าเกม 4 ธ.ค. 2026 · rank.js / rank-party.js) ──
// ตัดสินครั้งเดียวตอนน้องโต แล้วเก็บที่ตัวน้อง: cat.rank · cat.trait = { name, fx, rank, value, rare, from, why, at }
// cat.party = 1 → พิธียังไม่ได้เล่น (ป้าย "น้องรอฉลองอยู่!") · เล่นจบ/ข้ามแล้ว = ลบทิ้ง (markParty)
// น้องที่โตก่อนมีระบบนี้ไม่มี cat.rank → ไม่มีพิธี (ไม่สุ่มย้อนหลัง)
function sealRank(cat) {
  if (!cat || cat.rank) return;
  cat.rank = rankFor(rankReview(cat));
  cat.trait = { ...rollTrait(careLogOf(cat), cat.rank), at: now() };
  cat.party = 1;
}
/** น้องที่รอฉลอง: โตแล้วยังไม่ได้เล่นพิธี + น้องในห้องที่ถึงเลเวลโตแล้ว (ห้องในเมืองไม่ย้ายเอง — พิธีจะย้ายให้) */
export const partyCats = () => state.list.filter((c) => c.party === 1 || (c.state === 'room' && levelOf(c) >= GROWN_LV));
/** เตรียมน้องเข้าพิธี: ยังอยู่ในห้อง = ย้ายเป็นตัวโต + สรุปแรงค์ · คืนน้อง (null = ไม่มี/ยังไม่โต) */
export function partyReady(id) {
  const cat = catById(id);
  if (!cat) return null;
  if (cat.state === 'room' && levelOf(cat) >= GROWN_LV) graduate(id);
  return cat.rank ? cat : null;
}
/** เล่นพิธีจบ (หรือกดข้าม) แล้ว */
export function markParty(id) {
  const cat = catById(id);
  if (!cat || !cat.party) return;
  delete cat.party;
  save();
}

/**
 * จัดบ้านให้เรียบร้อยตอนเปิดห้อง — น้องที่ถึง Lv5 ค้างอยู่ (เช่นปิดแอปกลางฉากฉลอง) ย้ายไปหน้าแรก
 * คืน { grown } ให้หน้าจอบอกผู้เล่น
 */
export function settleHome() {
  const grown = [];
  for (const c of roomCats()) {
    if (levelOf(c) >= GROWN_LV) {
      c.state = 'grown';
      c.grownAt = now();
      sealRank(c);
      grown.push(c);
    }
  }
  if (grown.length) save();
  return { grown };
}

// ─────────────────────────────────────────────────────────────
// การ์ดส่งต่อน้อง
// ─────────────────────────────────────────────────────────────

/** ส่งการ์ดหาบ้านใหม่ได้ไหม — ลูกแมว Lv1-2 ที่ยังไม่มีการ์ดค้าง */
export function canSend(cat) {
  return !!cat && cat.state === 'room' && levelOf(cat) <= SEND_MAX_LV && !cat.card;
}

/** สำเนาน้องที่พกไปกับการ์ด — เท่าที่บ้านใหม่ต้องใช้สร้างตัวเดิม (ไม่มีค่าการเลี้ยง) */
export function cardSnapshot(cat) {
  return {
    id: cat.id, breed: cat.breed, sex: cat.sex, face: cat.face || null,
    name: cat.name || '', seed: cat.seed || 0, lv: levelOf(cat),
  };
}

/** จำว่าน้องตัวนี้มีการ์ดค้างอยู่ใบไหน (null = ไม่มี) */
export function setCard(catId, card) {
  const cat = catById(catId);
  if (!cat) return;
  if (JSON.stringify(cat.card || null) === JSON.stringify(card || null)) return;
  cat.card = card || null;
  save();
}

/** ย้ายบ้านเสร็จแล้ว (ฝั่งผู้ส่ง) — เอาน้องออกจากบ้าน (ห้องว่างหนึ่งช่อง) */
export function handOver(catId) {
  const i = state.list.findIndex((c) => c.id === catId);
  if (i < 0) return false;
  state.list.splice(i, 1);
  save();
  return true;
}

export const cardReceived = (cardId) => state.got.includes(cardId);

/**
 * รับน้องจากการ์ดเข้าบ้าน (ฝั่งผู้รับ) — สร้างตัวใหม่จากสำเนา ค่าการเลี้ยงเริ่มใหม่หมด
 * คืนน้องตัวใหม่ / 'full' ถ้าบ้านเต็ม / null ถ้ารับการ์ดนี้ไปแล้ว
 */
export function receiveCat(cardId, snap, fromName) {
  if (cardReceived(cardId)) return null;
  if (homeFull()) return 'full';
  const t = now();
  const need = {};
  for (const k of NEED_KEYS) need[k] = [k === 'clean' ? 50 : 60, t];
  const breed = BREEDS.some((b) => b.id === snap?.breed) ? snap.breed : rollBreed();
  const sex = snap?.sex === 'm' || snap?.sex === 'f' ? snap.sex : 'f';
  const cat = {
    id: 'card' + String(cardId).replace(/-/g, '').slice(0, 16),
    breed,
    sex,
    face: snap?.face || rollFaceId(breed, sex),
    name: String(snap?.name || '').slice(0, 16),
    foundAt: t,
    where: { stage: '', stageName: '' },
    from: String(fromName || 'เพื่อน').slice(0, 24),
    exp: 0,
    aff: 0,
    need,
    state: 'room',
    seed: Number(snap?.seed) || Math.floor(Math.random() * 1e6),
    card: null,
  };
  state.list.push(cat);
  state.got.push(cardId);
  save();
  return cat;
}

/**
 * น้องในห้องเลี้ยง แบบที่เพื่อนเห็นตอนมาเยี่ยม — ขึ้นไปกับโปรไฟล์สาธารณะ
 * เท่าที่ต้องใช้วาด: ไม่มีค่าความต้องการหรือ EXP จริง (เพื่อนเห็นแค่หน้าตา ชื่อ เลเวล)
 */
export function homePublic() {
  return roomCats().map((c) => ({
    id: c.id, breed: c.breed, sex: c.sex, face: c.face || null, name: c.name || '',
    seed: c.seed || 0, lv: levelOf(c), wait: false, card: !!c.card,   // wait: เครื่องเก่ายังอ่านช่องนี้ (กล่องหน้าประตูเลิกแล้ว)
  }));
}

/** น้องของเพื่อน (จาก homePublic) → ก้อนข้อมูลน้องที่ห้องกับตัววาดอ่านได้ เหมือนน้องของเรา */
export function visitorCat(p, t = now()) {
  const need = {};
  for (const k of NEED_KEYS) need[k] = [90, t];
  const lv = Math.max(1, Math.min(GROWN_LV, Number(p.lv) || 1));
  return {
    id: 'v:' + p.id, breed: BREEDS.some((b) => b.id === p.breed) ? p.breed : 'tabby',
    sex: p.sex === 'm' ? 'm' : 'f', face: p.face || null, name: String(p.name || ''),
    seed: Number(p.seed) || 0, exp: LV_EXP[lv], aff: 0, need,
    state: 'room', card: p.card ? { id: 'x' } : null, visitor: true,
  };
}

// ─────────────────────────────────────────────────────────────
// พบน้องระหว่างวิ่ง
// ─────────────────────────────────────────────────────────────

/**
 * รอบนี้กล่องจะโผล่ไหม — ถามครั้งเดียวตอนเริ่มวิ่ง
 * กล่องแรกการันตีเมื่อถึงเลเวล FIND_LEVEL / วันละไม่เกินหนึ่งกล่อง / มีการันตีสะสม
 */
export function rollFind(playerLv) {
  if (playerLv < FIND_LEVEL) return false;
  if (homeFull()) return false;   // ห้องเต็ม 5 ตัว = ไม่มีน้องใหม่ (โหมดบอสก็ล็อกไว้แล้ว)
  const f = state.finds;
  if (f.day === dayKey()) return false;
  if (!f.total) return true;
  if ((f.since || 0) >= FIND_PITY) return true;
  return Math.random() < FIND_CHANCE;
}

/** จบรอบโดยไม่ได้พบน้อง — นับเข้าการันตีสะสม */
export function noteRunNoFind(playerLv) {
  if (playerLv < FIND_LEVEL) return;
  state.finds.since = (state.finds.since || 0) + 1;
  save();
}

/** สุ่มสายพันธุ์ตามน้ำหนัก — สุ่มตั้งแต่ตอนวางกล่อง ลูกแมวที่วิ่งตามจะได้สีตรงกับตัวที่ได้จริง */
export function rollBreed() {
  const sum = BREEDS.reduce((s, b) => s + b.w, 0);
  let r = Math.random() * sum;
  for (const b of BREEDS) {
    r -= b.w;
    if (r < 0) return b.id;
  }
  return BREEDS[0].id;
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * พบน้องในกล่อง — สร้างน้องตัวใหม่ (ยังไม่มีชื่อ หน้าจอจะถามชื่อทีหลัง)
 * @param where { stage, stageName } ด่านที่พบ ใช้เขียนเรื่องราวตอนแรกของน้อง
 * คืน null ถ้าห้องเต็ม (ไม่ควรเกิด เพราะห้องเต็มเล่นโหมดบอสไม่ได้ แต่กันไว้)
 */
export function adoptFound(where = {}, pre = {}) {
  if (homeFull()) return null;
  const t = now();
  const need = {};
  // มาถึงแบบหิวนิด ๆ ง่วงหน่อย ตัวมอมแมม — การดูแลครั้งแรกได้ EXP ทันทีทุกอย่าง
  for (const k of NEED_KEYS) need[k] = [k === 'clean' ? 40 : 55, t];
  const cat = {
    id: newId(),
    breed: BREEDS.some((b) => b.id === pre.breed) ? pre.breed : rollBreed(),
    sex: pre.sex === 'm' || pre.sex === 'f' ? pre.sex : (Math.random() < 0.5 ? 'm' : 'f'),
    face: pre.face || null,   // หน้าเฉพาะตัว (src/faces.js) — เติมข้างล่างถ้ายังไม่มี
    name: '',
    foundAt: t,
    where: { stage: where.stage || '', stageName: where.stageName || '' },
    from: null,
    exp: 0,
    aff: 0,
    need,
    state: 'room',
    seed: Math.floor(Math.random() * 1e6),
    card: null,
    ...(pre.chibi ? { chibi: true } : {}),   // ลูกแมวลายเส้นใหม่ (น้องจิบิ render/chibi.js) — ทุกหน้าที่วาดผ่าน catSkin เห็นแบบใหม่
  };
  if (BREED_SEX[cat.breed]) cat.sex = BREED_SEX[cat.breed];
  // หน้าต้องตรงกับสายพันธุ์และเพศของตัวจริง — ลูกแมวที่ขี่คอระหว่างวิ่งใช้หน้าเดียวกันนี้
  if (!cat.face) cat.face = rollFaceId(cat.breed, cat.sex);
  state.list.push(cat);
  state.finds = { since: 0, day: dayKey(t), total: (state.finds.total || 0) + 1 };
  save();
  return cat;
}

/** ชื่อที่จะโชว์ — ยังไม่ได้ตั้งชื่อใช้คำเรียกกลาง ๆ */
export const nameOf = (cat) => cat?.name || 'น้องใหม่';

// ─────────────────────────────────────────────────────────────
// เรื่องราว
// ─────────────────────────────────────────────────────────────

const STORY_LOCKED = 'ยังไม่ปลดล็อก — น้องจะเล่าให้ฟังเมื่อสนิทกันมากขึ้น';

/**
 * เรื่องของน้องห้าตอน ปลดตอนละเลเวล
 * ตอนแรกเขียนจากเหตุการณ์จริง (ด่านที่พบ วันที่พบ) ทุกตัวจึงมีที่มาของตัวเองโดยไม่ต้องเขียนเพิ่ม
 * ตอนที่สองถึงห้ายังไม่มีเนื้อเรื่อง — รอคลังเรื่องที่กำลังเขียน
 */
export function storyOf(cat, fmtDate = (ms) => new Date(ms).toLocaleDateString('th-TH')) {
  const lv = levelOf(cat);
  const where = cat.where?.stageName || 'ริมทาง';
  const first = cat.from
    ? `ได้รับน้องมาจาก ${cat.from} ที่ช่วยน้องไว้ก่อนหน้านี้ เมื่อวันที่ ${fmtDate(cat.foundAt)}`
    : `พบน้องอยู่ในกล่องกระดาษใบเก่าระหว่างวิ่งผ่าน${where} เมื่อวันที่ ${fmtDate(cat.foundAt)} `
      + 'ตัว\u2060สั่นนิด ๆ แต่ยังร้องเมี้ยวทักทายเสียงเบา ๆ';
  const out = [{ n: 1, open: true, text: first }];
  for (let n = 2; n <= GROWN_LV; n++) {
    out.push({ n, open: lv >= n, text: lv >= n ? 'เรื่องราวตอนนี้กำลังเขียนอยู่ เร็ว ๆ นี้นะ' : STORY_LOCKED });
  }
  return out;
}

// ─────────────────────────────────────────────────────────────
// เครื่องมือทดสอบ (แผงดีบัก) — ไม่มีทางเรียกจากหน้าจอปกติ
// ─────────────────────────────────────────────────────────────

/** ย้อนเวลาของน้องทุกตัวไป h ชั่วโมง = เหมือนเวลาผ่านไป h ชั่วโมง */
export function debugAge(hours) {
  const ms = hours * 3600000;
  for (const c of state.list) {
    for (const k of NEED_KEYS) c.need[k][1] -= ms;
    if (c.expDay) c.expDay = '';
  }
  save();
}

/** เพิ่ม EXP ตรง ๆ (ข้ามเพดานรายวัน) */
export function debugExp(id, n) {
  const cat = catById(id);
  if (!cat) return null;
  const before = levelOf(cat);
  cat.exp += n;
  save();
  const after = levelOf(cat);
  return { before, after, grew: after >= GROWN_LV && before < GROWN_LV };
}

/** ล้างวันที่พบล่าสุด = รอบหน้ากล่องโผล่แน่นอน */
export function debugForceFind() {
  state.finds.day = '';
  state.finds.since = FIND_PITY;
  save();
}

/** พบน้องทันทีโดยไม่ต้องวิ่ง · pre = { breed, sex, chibi } (ปุ่มทดสอบเสกลูกแมวลายเส้นใหม่) */
export function debugAdopt(pre = {}) {
  const c = adoptFound({ stage: '', stageName: 'สวนหลังบ้าน' }, pre);
  if (c) state.finds.day = '';
  save();
  return c;
}

/** ทดสอบ: เสกน้องโตเต็มวัยสายพันธุ์ที่ระบุ (ลงวิ่งได้ทันที ไม่กินช่องห้อง) */
export function debugGrantGrown(breed, sex, extra = {}) {
  const t = now();
  const need = {};
  for (const k of NEED_KEYS) need[k] = [100, t];
  const cat = {
    id: newId(), breed, sex, face: rollFaceId(breed, sex), name: '',
    foundAt: t, where: { stage: '', stageName: 'ปุ่มเสก' }, from: null,
    exp: LV_EXP[GROWN_LV], aff: 0, need, state: 'grown',
    seed: Math.floor(Math.random() * 1e6), card: null,
    ...extra,
  };
  state.list.push(cat);
  save();
  return cat;
}

/** ล้างน้องทั้งหมด */
/** ทดสอบ (แผงทดสอบห้องเลี้ยง town/home-debug.js): ตั้งค่าความต้องการของน้องในห้องทุกตัว (เช่น 20 = หิว/มอม/ง่วง) */
export function debugNeeds(value, keys = NEED_KEYS) {
  const t = now();
  for (const c of roomCats()) for (const k of keys) c.need[k] = [value, t];
  save();
}
/** ทดสอบ: ล้างอาหารที่ค้างในชามทุกใบ */
export function debugClearDishes() {
  for (const c of roomCats()) c.dish = null;
  save();
}

export function debugClearCats() {
  state = blank();
  save();
}
