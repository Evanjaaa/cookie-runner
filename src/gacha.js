// src/gacha.js
// ─────────────────────────────────────────────────────────────
// ตู้กาช่า — แยกเป็นตู้ละหนึ่งสกินระดับ S (ผู้ใช้ 8 ธ.ค. 2026)
//
//   1 ตู้ = 1 สกินระดับ S (4 ตู้: ขนมหวาน · องค์หญิงหิมะ · ลูกคุณหนูจอมซน · พี่ชาวี)
//   ของในตู้ = สกิน S ของตู้ (โอกาสน้อยมาก) + สกินระดับ A + โทเคนของตู้นั้นเป็นก้อน 1/3/5/8/10 อัน
//   โทเคน 1 อันออกง่ายสุด ก้อนใหญ่ขึ้นออกยากขึ้นตามลำดับ · สะสมครบ TOKEN_NEED (30) แลกสกิน S ของตู้ได้
//   จ่ายด้วยตั๋วของตู้ (แจกในกิจกรรม) ก่อน → ตั๋วรุ้ง (ใช้ได้ทุกตู้) → ไม่มีตั๋วค่อยใช้เหรียญทอง
//
// สุ่ม "ประเภทรางวัล" ก่อน แล้วค่อยสุ่มของในประเภทนั้น ไม่ใช่สุ่มจากกองรวมทีเดียว
// สัดส่วนจึงคงที่ไม่ว่าสกิน A จะมีกี่ชุด · โทเคน 1 อัน = "ที่เหลือจาก 100%" ผลรวมไม่มีทางเกินหรือขาด
// ─────────────────────────────────────────────────────────────
import { pullPool, grantOutfit, isOwned, outfitById, OUTFIT_COST } from './outfits.js';
import { loadGold, saveGold, loadPref, savePref } from './storage.js';

export const DUPE_REFUND = 1200;   // ได้ชุดซ้ำ = คืนทองบางส่วน ไม่ให้รู้สึกเสียเปล่า
export const MULTI_PULLS = 5;
export const TOKEN_NEED = 30;      // โทเคนที่ต้องใช้แลกสกิน S ของตู้

/**
 * ตู้ทั้งหมด — id ตู้ = id สกิน S ของตู้ · ticket/token = id ภาพใน render/item-art.js (ITEMS)
 * ลำดับนี้ = ลำดับการ์ดตั๋วในคอลัมน์ซ้ายและป้ายโปรโมท · เพิ่มตู้ใหม่ = เพิ่มแถวที่นี่ + ภาพตั๋ว/โทเคน
 */
export const MACHINES = [
  { id: 'sweet', ticket: 'sweetTicket', token: 'sweetToken' },
  { id: 'princess', ticket: 'snowTicket', token: 'snowToken' },
  { id: 'noble', ticket: 'nobleTicket', token: 'nobleToken' },
  { id: 'chawee', ticket: 'chaweeTicket', token: 'chaweeToken' },
];
export const machineById = (id) => MACHINES.find((m) => m.id === id) || MACHINES[0];
export const RAINBOW = 'rainbow';  // ตั๋วรุ้ง — ใช้ได้ทุกตู้

/**
 * อัตราออกของทุกตู้ (เท่ากันทุกตู้) — เรียงจากหายากไปง่าย · ตารางในปุ่ม ! อ่านจากตรงนี้ที่เดียว
 * โทเคน 1 อัน = ส่วนที่เหลือ (50%) · เฉลี่ยได้โทเคน ~2.2 อัน/ครั้ง → ครบ 30 ราว 14 ครั้ง
 */
const RARE_ODDS = [
  { kind: 'skin', rate: 0.005 },          // สกิน S ของตู้ตรง ๆ ไม่ต้องแลก
  { kind: 'a', rate: 0.12 },              // สกินระดับ A (สุ่ม 1 ชุดจากทั้งหมด)
  { kind: 'token', n: 10, rate: 0.025 },
  { kind: 'token', n: 8, rate: 0.04 },
  { kind: 'token', n: 5, rate: 0.09 },
  { kind: 'token', n: 3, rate: 0.22 },
];
export const MACHINE_ODDS = [
  ...RARE_ODDS,
  { kind: 'token', n: 1, rate: Math.max(0, 1 - RARE_ODDS.reduce((s, o) => s + o.rate, 0)) },
];

/** ของในตู้ (หน้า "ดูสกินอื่นๆ"): สกิน S ของตู้ + สกินระดับ A ทั้งหมด */
export function machinePool(id) {
  const m = machineById(id);
  return pullPool().filter((o) => o.id === m.id || o.rarity === 'normal');
}

// ── กระเป๋า: ทอง · โทเคน · ตั๋ว ─────────────────────────────
// โทเคน/ตั๋วเก็บผ่าน savePref → ขึ้นคลาวด์เองในก้อน extra (net/sync.js) ไม่ต้องเพิ่มคอลัมน์

let gold = loadGold();
const tokens = loadPref('gachaTokens', {});
const tickets = loadPref('gachaTickets', {});
const count = (bag, k) => Math.max(0, Math.floor(Number(bag?.[k]) || 0));

export function getGold() {
  return gold;
}

export function addGold(n) {
  gold = Math.max(0, gold + n);
  saveGold(gold);
  return gold;
}

export const tokenCount = (id) => count(tokens, id);
export function addTokens(id, n) {
  tokens[id] = Math.max(0, tokenCount(id) + Math.floor(n));
  savePref('gachaTokens', tokens);
  return tokens[id];
}

/** ตั๋วของตู้ id (หรือ RAINBOW) */
export const ticketCount = (id) => count(tickets, id);
/** แจกตั๋ว — กิจกรรมในอนาคตเรียกตัวนี้ (n ติดลบ = หัก) */
export function addTickets(id, n) {
  tickets[id] = Math.max(0, ticketCount(id) + Math.floor(n));
  savePref('gachaTickets', tickets);
  return tickets[id];
}

/** สุ่ม times ครั้งที่ตู้ id จะจ่ายด้วยอะไร — ตั๋วตู้ → ตั๋วรุ้ง → ทอง (ตั๋วต้องพอทั้งรอบ ไม่จ่ายปนกัน) */
export function payment(id, times) {
  if (ticketCount(id) >= times) return { by: 'ticket', key: id, n: times };
  if (ticketCount(RAINBOW) >= times) return { by: 'ticket', key: RAINBOW, n: times };
  return { by: 'gold', cost: OUTFIT_COST * times };
}

// ── แลกโทเคน ────────────────────────────────────────────────

/** 'ok' แลกได้ · 'owned' มีสกินแล้ว · 'short' โทเคนยังไม่ครบ */
export function exchangeState(id) {
  if (isOwned(id)) return 'owned';
  return tokenCount(id) >= TOKEN_NEED ? 'ok' : 'short';
}

/** แลกโทเคนเป็นสกิน S ของตู้ — คืนชุดที่ได้ หรือ null ถ้าแลกไม่ได้ */
export function exchangeTokens(id) {
  if (exchangeState(id) !== 'ok') return null;
  addTokens(id, -TOKEN_NEED);
  grantOutfit(id);
  return outfitById(id);
}

// ── ของรางวัลอื่นจากโทเคน (ผู้ใช้ 9 ธ.ค. 2026) ──────────────────
// โทเคนที่เหลือ (มีสกิน S แล้ว / เก็บเกิน) แลกของธีมตู้นั้นได้ — ภาพของจริงจะวาดทีละอย่างทีหลัง
//   สีชุดแบบใหม่ของสกิน S · พื้นหลังโปรไฟล์ธีมตู้ (แทนของแต่งบ้าน — ผู้ใช้ 9 ธ.ค. 2026) · กรอบโปรไฟล์ธีมตู้ = แลกได้ครั้งเดียว (จดใน tokenRewards)
//   ตั๋วตู้อื่น 1 ใบ = แลกซ้ำได้ (ช่วยคนที่โชคไม่ดีไปลุ้นตู้อื่นต่อ)
// เอฟเฟกต์อัปเลเวลไม่อยู่ที่นี่ — ผู้ใช้เก็บไว้ใช้กับสกิน SS ขึ้นไป
export const REWARD_COST = { color: 50, bg: 15, frame: 10, ticket: 10 };
export const BG_NAME = { sweet: 'ทุ่งขนมหวาน', princess: 'เมืองหิมะ', noble: 'ห้องโถงวัง', chawee: 'พรมแดง VIP' };
const TICKET_NAME = { sweet: 'ตั๋วขนมหวาน', princess: 'ตั๋วองค์หญิงหิมะ', noble: 'ตั๋วลูกคุณหนู', chawee: 'ตั๋วพี่ชาวี' };
const rewardsOwned = new Set(loadPref('tokenRewards', []));

/** ของที่แลกได้ด้วยโทเคนตู้ id — { id, kind, name, cost, once, ticketFor? } */
export function tokenRewards(id) {
  const m = machineById(id);
  return [
    { id: m.id + ':color', kind: 'color', name: 'สีชุดแบบใหม่', cost: REWARD_COST.color, once: true },
    { id: m.id + ':bg', kind: 'bg', name: 'พื้นหลังโปรไฟล์', cost: REWARD_COST.bg, once: true },
    { id: m.id + ':frame', kind: 'frame', name: 'กรอบโปรไฟล์', cost: REWARD_COST.frame, once: true },
    ...MACHINES.filter((o) => o.id !== m.id).map((o) => ({
      id: m.id + ':ticket:' + o.id, kind: 'ticket', name: TICKET_NAME[o.id], cost: REWARD_COST.ticket, once: false, ticketFor: o.id,
    })),
  ];
}

/** ได้ของชิ้นนี้ไปแล้วหรือยัง (เฉพาะของที่แลกได้ครั้งเดียว) */
export const rewardOwned = (rid) => rewardsOwned.has(rid);

/** ให้ของรางวัลแบบครั้งเดียวตรง ๆ ไม่หักโทเคน — แผงทดสอบใช้ (เช่น ปลดกรอบโปรไฟล์ครบทุกตู้) */
export function grantReward(rid) {
  if (rewardsOwned.has(rid)) return false;
  rewardsOwned.add(rid);
  savePref('tokenRewards', [...rewardsOwned]);
  return true;
}

/** 'ok' แลกได้ · 'owned' ได้แล้ว · 'short' โทเคนไม่พอ */
export function rewardState(mid, r) {
  if (r.once && rewardOwned(r.id)) return 'owned';
  return tokenCount(mid) >= r.cost ? 'ok' : 'short';
}

/** แลกของรางวัล rid ด้วยโทเคนตู้ mid — คืนของที่ได้ หรือ null ถ้าแลกไม่ได้ */
export function exchangeReward(mid, rid) {
  const r = tokenRewards(mid).find((x) => x.id === rid);
  if (!r || rewardState(mid, r) !== 'ok') return null;
  addTokens(mid, -r.cost);
  if (r.kind === 'ticket') addTickets(r.ticketFor, 1);
  else {
    rewardsOwned.add(r.id);
    savePref('tokenRewards', [...rewardsOwned]);
  }
  return r;
}

// ── สุ่ม ────────────────────────────────────────────────────

function giveOutfit(outfit) {
  const isNew = grantOutfit(outfit.id);
  return { kind: 'outfit', outfit, isNew, refund: isNew ? 0 : DUPE_REFUND };
}

function rollOne(m) {
  let r = Math.random();
  const hit = MACHINE_ODDS.find((o) => (r -= o.rate) < 0) || MACHINE_ODDS[MACHINE_ODDS.length - 1];
  if (hit.kind === 'skin') return giveOutfit(outfitById(m.id));
  if (hit.kind === 'a') {
    const list = pullPool().filter((o) => o.rarity === 'normal');
    if (list.length) return giveOutfit(list[Math.floor(Math.random() * list.length)]);
  }
  const n = hit.n || 1;
  return { kind: 'token', machine: m.id, token: m.token, n, refund: 0 };
}

/**
 * สุ่ม times ครั้งที่ตู้ id — หักตั๋ว/ทองครั้งเดียวตอนต้น
 * คืน { ok:false, need } ถ้าทองไม่พอ เพื่อให้ฝั่ง UI บอกได้ว่าขาดเท่าไหร่
 */
export function pull(times = 1, id = MACHINES[0].id) {
  const m = machineById(id);
  const pay = payment(m.id, times);
  if (pay.by === 'gold' && gold < pay.cost) return { ok: false, need: pay.cost - gold };

  if (pay.by === 'ticket') addTickets(pay.key, -pay.n);
  else addGold(-pay.cost);

  const results = [];
  for (let i = 0; i < times; i++) results.push(rollOne(m));

  // โทเคนกับทองคืนจากชุดซ้ำ ใส่กระเป๋ารวมทีเดียวตอนจบ
  const got = results.reduce((sum, r) => sum + (r.kind === 'token' ? r.n : 0), 0);
  if (got) addTokens(m.id, got);
  const refund = results.reduce((sum, r) => sum + r.refund, 0);
  if (refund) addGold(refund);

  return { ok: true, pay, refund, tokens: got, machine: m.id, results };
}
