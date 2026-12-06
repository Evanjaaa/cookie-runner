// src/rank.js
// ─────────────────────────────────────────────────────────────
// สรุปแรงค์การเลี้ยง + สุ่มพรติดตัว ตอนน้องโตเต็มวัย (ผู้ใช้สั่งเริ่มทำ 4 ธ.ค. 2026 · GAME_PLAN.md ข้อ 13)
//   ไฟล์นี้คิดอย่างเดียว ไม่วาด ไม่เซฟ — พิธีฉลอง (rank-ceremony.js) และหน้าทดสอบ (rank-lab.html) ใช้ชุดเดียวกัน
//
// แรงค์ = สัดส่วน "วันที่ดูแลครบรายการ (ได้ดาว)" ต่อ "วันที่น้องอยู่กับเรา" (cats.js starInfo)
//   ครบทุกวัน + ความผูกพันเต็ม 5 หัวใจตอนโต = SS+ (ผู้ใช้ 4 ธ.ค.: มินิเกมกลายเป็นงานประจำวันแล้ว) · ครบทุกวัน = SS · ≥ 80% S · ≥ 60% A · ≥ 40% B · ต่ำกว่านั้น C
//   โต 5 วัน: ครบ 5 SS · 4 S · 3 A · 2 B · 0–1 C   |   ใช้ยาเร่งโต (3 วัน): ครบ 3 SS · 2 A · 1 B · 0 C
//   → ยาเร่งไม่ได้เปรียบ (ต้องครบทุกวันถึงจะ SS ขึ้นไป) และไม่เสียเปรียบถ้าดูแลครบ
//   (เกณฑ์ร่าง — ผู้ใช้ยังไม่ได้ยืนยันตัวเลข · ปรับที่ RANK_RULE ที่เดียว)
//
// พร = สุ่มมีน้ำหนักตามวิธีเลี้ยงที่ทำมากสุด (cat.log · careLogOf) · ค่าพรตามแรงค์ (TRAITS.vals ช่อง C → SS+)
// ─────────────────────────────────────────────────────────────

export const RANKS = ['C', 'B', 'A', 'S', 'SS', 'SS+'];

/** เกณฑ์สัดส่วนวันได้ดาว → แรงค์ (ไล่จากสูงไปต่ำ · SS+/SS ต้องครบทุกวัน) */
export const RANK_RULE = [
  { rank: 'S', min: 0.8 },
  { rank: 'A', min: 0.6 },
  { rank: 'B', min: 0.4 },
  { rank: 'C', min: 0 },
];

/**
 * แรงค์จากผลการเลี้ยง
 * @param {{ stars: number, days: number, hearts?: number }} r stars = วันที่ได้ดาว · days = วันที่อยู่ด้วยกัน · hearts = ความผูกพันตอนโต (0–5)
 */
export const SSP_HEARTS = 5;
export function rankFor({ stars, days, hearts = 0 }) {
  const d = Math.max(1, days | 0);
  const s = Math.max(0, Math.min(d, stars | 0));
  if (s >= d) return (hearts | 0) >= SSP_HEARTS ? 'SS+' : 'SS';
  const r = s / d;
  return RANK_RULE.find((x) => r >= x.min - 1e-9).rank;
}

/**
 * พรติดตัวทั้งหมด (ร่าง 10 แบบ · GAME_PLAN.md ข้อ 13) — ย้ายมาจาก main.js ให้หน้าเกม/พิธี/หน้าทดสอบใช้ชุดเดียวกัน
 *   vals = ค่าตามแรงค์ C · B · A · S · SS · SS+ · rare = พรหายาก (สุ่มติดยากกว่า)
 *   from = กลุ่มวิธีเลี้ยงที่ทำให้ลุ้นพรนี้ง่ายขึ้น (CARE_GROUPS)
 */
export const TRAITS = [
  // ชื่อใหม่ + รูปการ์ด (ผู้ใช้ 5 ธ.ค. 2026 · ต้นฉบับ public/พร*.png ฯลฯ ไม่ commit → public/ui/bless-*.webp 420px)
  //   หายาก (รสทิพย์ · อุ้งเท้าสุวรรณ) = การ์ดกรอบทอง · ที่เหลือกรอบรุ้ง · ตัวเลข vals ยังเป็นชุดเดิม (ชุดใหม่ที่เคยเสนอยังไม่ยืนยัน)
  { name: 'ลมพลิ้ว', fx: 'วิ่งเร็วขึ้น', vals: ['2%', '3%', '5%', '6%', '8%', '10%'], from: 'play', img: '/ui/bless-wind.webp' },
  { name: 'จันทร์อิ่ม', fx: 'เกจพุงอิ่มเต็มเร็วขึ้น', vals: ['5%', '8%', '13%', '15%', '20%', '25%'], from: 'feed', img: '/ui/bless-moon.webp' },
  { name: 'รสทิพย์', fx: 'คะแนนของกินเพิ่มขึ้น', vals: ['3%', '5%', '9%', '12%', '16%', '20%'], rare: true, from: 'feed', img: '/ui/bless-taste.webp' },
  { name: 'สายใยผูกใจ', fx: 'พลาดแล้วคอมโบไม่หลุด (ครั้งต่อรอบ)', vals: ['1', '1', '2', '2', '3', '3'], from: 'bathe', img: '/ui/bless-bond.webp' },
  { name: 'หัวใจคริสตัล', fx: 'หลังชนอมตะนานขึ้น (วินาที)', vals: ['0.3', '0.5', '0.8', '0.9', '1.2', '1.5'], from: 'pet', img: '/ui/bless-heart.webp' },
  { name: 'เนตรมัจฉาทอง', fx: 'ปลาทองโผล่บ่อยขึ้น', vals: ['5%', '8%', '13%', '15%', '20%', '25%'], from: 'pet', img: '/ui/bless-goldfish.webp' },
  { name: 'ประกายไม่ดับ', fx: 'จุดเลเซอร์อยู่นานขึ้น (วินาที)', vals: ['0.3', '0.5', '0.8', '0.9', '1.2', '1.5'], from: 'play', img: '/ui/bless-spark.webp' },
  { name: 'เมฆาคุ้มภัย', fx: 'เหตุการณ์ร้ายเบาลง', vals: ['10%', '15%', '25%', '30%', '40%', '50%'], from: 'bathe', img: '/ui/bless-cloud.webp' },
  { name: 'อุ้งเท้าสุวรรณ', fx: 'ทองต่อรอบเพิ่มขึ้น', vals: ['3%', '5%', '8%', '9%', '12%', '15%'], rare: true, from: 'game', img: '/ui/bless-goldpaw.webp' },
  { name: 'เปลวดารา', fx: 'ปุ่มสกิลออกฤทธิ์นานขึ้น', vals: ['5%', '8%', '14%', '18%', '24%', '30%'], from: 'game', img: '/ui/bless-flame.webp' },
];
/** ชื่อเดิม (ก่อน 5 ธ.ค. 2026) → ชื่อใหม่ — น้องที่สรุปพรไปแล้วเก็บชื่อเดิมไว้ใน cat.trait.name */
const TRAIT_OLD = { 'ขาไว': 'ลมพลิ้ว', 'ท้องไว': 'จันทร์อิ่ม', 'นักชิม': 'รสทิพย์', 'คอมโบเหนียว': 'สายใยผูกใจ', 'ใจแกร่ง': 'หัวใจคริสตัล',
  'ตาไวปลาทอง': 'เนตรมัจฉาทอง', 'นักล่าเลเซอร์': 'ประกายไม่ดับ', 'ร่มคู่ใจ': 'เมฆาคุ้มภัย', 'อุ้งเท้าทอง': 'อุ้งเท้าสุวรรณ', 'ไฟแรง': 'เปลวดารา' };
/** หาพรจากชื่อ (รับชื่อเดิมด้วย) */
export const traitByName = (name) => TRAITS.find((x) => x.name === (TRAIT_OLD[name] || name)) || null;
/** รูปการ์ดของพร (ไม่รู้จัก = อุ้งเท้าเดิม) */
export const traitImg = (name) => traitByName(name)?.img || '/ui/blessing-paw.webp';

/**
 * กลุ่มวิธีเลี้ยง (คีย์ใน cat.log) → คำบอกที่มาของพร
 *   GAME_PLAN: ป้อนอาหาร → จันทร์อิ่ม·รสทิพย์ · เล่นของเล่น → ลมพลิ้ว·ประกายไม่ดับ · อาบน้ำ → เมฆาคุ้มภัย·สายใยผูกใจ · ลูบหัว → หัวใจคริสตัล·เนตรมัจฉาทอง
 *   ที่ยังไม่ผูกกลุ่มในแผน (จัดตอนทำจริง 4 ธ.ค.): มินิเกมด้วยกัน → อุ้งเท้าสุวรรณ·เปลวดารา · น้ำ = กลุ่มอาหาร · พาเข้านอน = กลุ่มลูบหัว (อยู่ด้วยกัน)
 */
export const CARE_GROUPS = {
  feed: { keys: ['feed', 'drink'], why: 'เพราะเธอป้อนข้าวป้อนน้ำน้องสม่ำเสมอ', label: 'ป้อนข้าวป้อนน้ำบ่อย', how: 'ป้อนข้าวป้อนน้ำน้องสม่ำเสมอ' },
  play: { keys: ['play'], why: 'เพราะเธอเล่นของเล่นกับน้องบ่อย', label: 'เล่นของเล่นบ่อย', how: 'เล่นของเล่นกับน้องบ่อย' },
  bathe: { keys: ['bathe'], why: 'เพราะเธออาบน้ำดูแลขนน้องอย่างดี', label: 'อาบน้ำดูแลขนบ่อย', how: 'อาบน้ำดูแลขนน้องบ่อย' },
  pet: { keys: ['pet', 'sleep'], why: 'เพราะเธอลูบหัวและอยู่ข้าง ๆ น้องบ่อย', label: 'ลูบหัวอยู่ด้วยกันบ่อย', how: 'ลูบหัวและอยู่ข้าง ๆ น้องบ่อย' },
  game: { keys: ['game'], why: 'เพราะเธอเล่นมินิเกมกับน้องบ่อย', label: 'เล่นมินิเกมด้วยกันบ่อย', how: 'เล่นมินิเกมกับน้องบ่อย' },
};
/** ถ่วงน้ำหนัก: ทุกพรมีโอกาสพื้นฐาน + กลุ่มที่ทำมากได้เพิ่มตามสัดส่วน · พรหายากคูณลด */
const BASE_W = 1;
const GROUP_W = 12;
const RARE_MUL = 0.35;

/** สัดส่วนการเลี้ยงแต่ละกลุ่ม (รวม = 1 · ไม่เคยเลี้ยงเลย = ทุกกลุ่ม 0) */
export function careShare(log = {}) {
  const sum = {};
  let all = 0;
  for (const [g, { keys }] of Object.entries(CARE_GROUPS)) {
    sum[g] = keys.reduce((a, k) => a + Math.max(0, Number(log[k]) || 0), 0);
    all += sum[g];
  }
  for (const g of Object.keys(sum)) sum[g] = all ? sum[g] / all : 0;
  return sum;
}

/** น้ำหนักสุ่มของพรแต่ละแบบ (ไว้โชว์ในหน้าทดสอบด้วย) → [{ t, w, p }] */
export function traitOdds(log = {}) {
  const share = careShare(log);
  const list = TRAITS.map((t) => ({ t, w: (BASE_W + GROUP_W * (share[t.from] || 0)) * (t.rare ? RARE_MUL : 1) }));
  const tot = list.reduce((a, x) => a + x.w, 0);
  for (const x of list) x.p = x.w / tot;
  return list;
}

/**
 * สุ่มพรติดตัว → { name, fx, rank, value, rare, from, why }
 * @param log สมุดจดการเลี้ยง (careLogOf) · rank แรงค์ที่ได้ · rnd ตัวสุ่ม (0..1) ทดสอบใส่เองได้
 */
export function rollTrait(log, rank, rnd = Math.random) {
  const odds = traitOdds(log);
  let x = rnd() * odds.reduce((a, o) => a + o.w, 0);
  let pick = odds[odds.length - 1].t;
  for (const o of odds) { x -= o.w; if (x <= 0) { pick = o.t; break; } }
  const i = Math.max(0, RANKS.indexOf(rank));
  return { name: pick.name, fx: pick.fx, rank, value: pick.vals[i], rare: !!pick.rare, from: pick.from, img: pick.img, why: CARE_GROUPS[pick.from]?.why || '' };
}

/** ข้อความผลพรแบบอ่านง่าย: "วิ่งเร็วขึ้น 6%" / "หลังชนอมตะนานขึ้น 0.9 วินาที" */
export function traitEffect(t) {
  const m = t.fx.match(/^(.*?)\s*\((.+)\)$/);
  if (!m) return `${t.fx} ${t.value}`;
  return m[2] === 'วินาที' ? `${m[1]} ${t.value} วินาที` : `${m[1]} ${t.value} ${m[2]}`;
}

/** คำปลอบ/คำชมตามแรงค์ (จังหวะเปิดแรงค์) */
export const RANK_LINE = {
  C: 'น้องโตมาอย่างแข็งแรง ขอบคุณที่ดูแลนะ',
  B: 'น้องโตมาอย่างแข็งแรง ขอบคุณที่ดูแลนะ',
  A: 'ดูแลน้องได้ดีมากเลย!',
  S: 'ยอดเยี่ยม! น้องมีความสุขมาก',
  SS: 'สุดยอด! ดูแลครบทุกวันเลย',
  'SS+': 'สมบูรณ์แบบ! ดูแลครบทุกวัน ผูกพันกันเต็มหัวใจ',
};
