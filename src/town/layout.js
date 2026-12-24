// src/town/layout.js
// ─────────────────────────────────────────────────────────────
// ผังเมืองแมวเหมียว — ตำแหน่งทุกอย่าง + พื้นที่ยืนได้ (ชุดเดียวที่ภาพ world/bridge/play และฟิสิกส์ใน main ใช้ร่วมกัน)
//
// ขยายเมือง (ผู้ใช้ 31 ต.ค.): แม่น้ำคั่นกลางเมือง · สะพานไทยโค้งมีศาลากลาง (แต่งสไตล์ปราสาทแมวเหมียว) · เรือทางลัด
//   ฝั่งร้านค้า (ซ้าย · ลำดับที่ผู้ใช้สั่ง 24 ธ.ค. 2026): ร้านดูแลเหมียว + ลานหม้อน้ำยา → ร้านอาหารเหมียว + ลานอาหาร → กังหันลม → ลานปิกนิก → ท่าเรือ → ร้านอัปเกรด (ลานน้ำพุซ่อนไว้ก่อน FOUNTAIN_X)
//   ฝั่งปราสาท (ขวา): สวนดอกไม้ · ร้านของเล่น ร้านแลกของรางวัล · ท่าเรือ · ปราสาท
//   กระโดดขึ้นไปยืนบนของได้ (หลังคาร้าน กันสาด ม้านั่ง น้ำพุ ศาลา ซุ้มขนม ...) — ดู SURFACES
//
// หน่วยโลก: สูง 420 (เท่าจอเกม) · เท้าน้องบนถนนอยู่ที่ GY · y มากขึ้น = ลงล่าง
// ─────────────────────────────────────────────────────────────

import { POTIONS } from './potion/potions.js';
import { TABLES as CAFE_TABLES, SEAT_DX as CAFE_SEAT, CANOPY_W } from './cafe/rules.js';
import { MAT, TABLE, BENCH1, SWING, EGG, STALL, X0 as PARK0, X1 as PARK1 } from './picnic/spots.js';

export const H = 420;
export const GY = 330;            // เส้นเท้าน้อง = ขอบหลังของถนน
export const ROAD_B = 382;        // ขอบหน้าถนน → คันหิน → แม่น้ำหน้าเมือง
export const DEPTH = ROAD_B - GY; // ความลึกของถนน/พื้นสะพาน (หลัง → หน้า)
export const WORLD_W = 16535;     // ท้ายเมือง = ดินแดนปราสาทแมวเหมียว (REALM ข้างล่าง · ภาพ castle.js)
export const START_X = 150;
// ── ลำดับโซนฝั่งร้านค้า (ผู้ใช้ 24 ธ.ค. 2026) — เว้นช่องระหว่างโซน ~110 เท่ากัน · ร้านกับลานที่ติดกันเป็นโซนเดียว ──
//   โซน (ขอบซ้าย–ขวาที่เห็นจริง): ดูแล+น้ำยา 202–1771 · อาหาร 1881–3681 · กังหัน 3791–4303 · ปิกนิก 4413–6271 · ท่าเรือ 6381–7195 · อัปเกรด 7305–8469 · หัวสะพาน 8549
//   DX = เลื่อนทั้งโซนจากพิกัดของโซนเอง (zone-shift.js) — ห้องออนไลน์ใช้พิกัดของโซน ย้ายแล้วไม่ต้อง deploy ห้องใหม่
export const BREW_DX = -1800, CAFE_DX = 1687, PICNIC_DX = -2223;
const CARE_X = 262, MILL_X = 4005, PIER_A = 6788, HOME_X = 7431;
/** กลางลานน้ำพุในเมือง · null = ซ่อนไว้ก่อน (ผู้ใช้ 24 ธ.ค. จะย้ายไปอีกฝั่งรอบหน้า) — ใส่เลขกลับ = น้ำพุ ม้านั่งสองข้าง จุดแวะเรือ เสียงน้ำ แสงไฟ กลับมาครบ (ใช้ที่กว้าง ~620) */
export const FOUNTAIN_X = null;
// 23 ธ.ค. 2026: แทรกที่ดินเพิ่ม 1,300 หลังร้านดูแลเหมียว (วางหม้อน้ำยา 4 ใบ) — ทุกอย่างตั้งแต่ทุ่งกังหันไปทางขวาเลื่อน +1300 เท่ากันหมด
//   รอบสอง: ร้านอัปเกรดใหม่กว้าง 959 (เดิม 260) — ทุกอย่างตั้งแต่ท่าเรือฝั่งร้านค้าไปทางขวาเลื่อน +520 (ห้องออนไลน์รับ x ได้ถึง 16500 = น้องเดินสุดที่ 16495)

// ── สะพาน ─────────────────────────────────────────────────────
// พื้นสะพานโค้งขึ้นจากถนนสองฝั่ง (ทางลาดนุ่ม smoothstep) แล้วราบตรงกลางที่ศาลาตั้ง · แม่น้ำลอดใต้ช่วง rx ± half
export const BRIDGE = { x0: 8600, x1: 9340, ramp: 250, rise: 88, rx: 8970, half: 150 };
export const DECK_Y = GY - BRIDGE.rise;   // ระดับพื้นศาลา (ยอดสะพาน)

/** สะพานยกพื้นสูงจากถนนเท่าไรตรง x (0 = ถนนปกติ) */
export function deckLift(x) {
  const { x0, x1, ramp, rise } = BRIDGE;
  if (x <= x0 || x >= x1) return 0;
  const u = x < x0 + ramp ? (x - x0) / ramp : x > x1 - ramp ? (x1 - x) / ramp : 1;
  return rise * u * u * (3 - 2 * u);
}
/** พื้นแข็งที่เดินได้ตลอด (ถนน + พื้นสะพาน) — ตกไม่ทะลุ */
export function groundY(x) { return GY - deckLift(x); }

// ศาลากลางสะพาน: เสา 4 คู่ · หลังคาไทยสองชั้น ชายคาล่างที่ eave · สันหลังคาราบ (ยืนได้)
const SX = BRIDGE.rx, EAVE = DECK_Y - 125;
export const SALA = {
  cx: SX, eave: EAVE,
  posts: [-96, -36, 36, 96],
  low: { w0: 140, w1: 100, rise: 25 },     // หลังคาชั้นล่าง: กว้างครึ่งหนึ่ง 140 ที่ชายคา → 100 ที่บน
  up: { w0: 104, w1: 62, top: EAVE - 55 }, // ชั้นบน: ฐาน 104 → สัน 62
};
// รูปปั้นแมวเฝ้าหัวสะพานสองฝั่ง
export const STATUES = [{ x: BRIDGE.x0 - 30, face: 1 }, { x: BRIDGE.x1 + 30, face: -1 }];

// ── สถานที่ ───────────────────────────────────────────────────
/**
 * kind: shop (เปิดหน้าร้านหมวด tab) · bench (นั่งพัก) · castle (ยังไม่เปิด) · deco (ตกแต่ง)
 *       pier (ท่าเรือ — ล่องเรือไป to) · picnic (เสื่อ/โต๊ะเตี้ย สั่งขนมได้) · swing (ที่นั่งโยก: ชิงช้า เก้าอี้ไข่)
 * doorK = ประตูอยู่ที่สัดส่วนนี้ของความกว้าง (น้องยืนตรงนั้นแล้วใช้งาน) · gy = ระดับพื้นตรงประตู (ค่าเริ่มต้น GY)
 * sprite = ไฟล์ภาพแทนภาพวาด (ดูหัว world.js) · art: false = ภาพอยู่ในชิ้นอื่น (ตั่งในศาลา)
 */
// Bakery drawing units. Separate the height of the shopfront from the
// roof rise so both landings stay within one ordinary jump.
export const BAKERY = {
  baseWidth: 270, facadeScale: 1.14, ledge: 132, domeBase: 166, domeRise: 98,
};

// ร้านอาหารเหมียว (town-restaurant.js · ผู้ใช้ 22 ธ.ค. 2026) — ความสูงจากพื้นของส่วนที่ฉากอื่นใช้ร่วม: ชายคาปีก กันสาดหน้าประตู สันหลังคา ยอดจั่ว · ครึ่งความกว้าง/สูงช่องประตู
export const RESTO = { eave: 134, awn: 158, ridge: 294, peak: 317, doorW: 45, doorH: 119 };

// ร้านดูแลเหมียว (town-care.js · ผู้ใช้ 23 ธ.ค. 2026) — ภาพวาดด้วยพิกเซลของภาพตัวอย่าง: k = ย่อเหลือกี่เท่า · ox = กลางประตู · oy = พื้น
export const CARE = { k: 0.35, ox: 800, oy: 866 };

// ร้านอัปเกรดอุปกรณ์ + เลานจ์โชว์รูม (town-upgrade.js · ผู้ใช้ 23 ธ.ค. 2026) — k/ox/oy แบบเดียวกับ CARE
//   left = ขอบซ้ายของร้านในภาพ · table = กลางโต๊ะไอแพด · seat = กลางโต๊ะถึงกลางตัวน้องบนเก้าอี้ (พิกเซลของแบบทั้งหมด)
//   up = ผนังชั้นล่างสูงกว่าแบบกี่พิกเซล (ผู้ใช้ 23 ธ.ค. ขอร้านสูงขึ้น) — ทุกอย่างเหนือผนัง (หลังคา ป้าย เฟือง ไฟเพดาน ที่ยืน) เลื่อนขึ้นเท่านี้ ของที่ตั้งพื้นอยู่ที่เดิม
export const UPG = { k: 0.47, ox: 1051, oy: 710, left: -62, table: 505, seat: 196, up: 56 };
const UPG_X = HOME_X, upg = (px) => UPG_X + (px - UPG.left) * UPG.k;   // ขอบซ้ายร้าน · พิกเซลแบบ → พิกัดโลก

// กังหันลมหลังใหญ่ (town-windmill.js · ผู้ใช้ 24 ธ.ค. 2026) — x = กลางหอ/กลางประตู · k = ย่อเหลือกี่เท่า · ที่เหลือเป็นหน่วยวาด
//   half = ครึ่งความกว้างระเบียง · deck = ความสูงที่น้องยืนบนระเบียง · hub = แกนใบพัด (ลบ = ขึ้นบน) · sail = ความยาวใบพัด
// ระเบียงต้องสูงเกินกระโดดสองชั้น (~234 หน่วยเมือง ดู JUMP) — 610 × 0.4 = 244 (ผู้ใช้ 24 ธ.ค.: "ให้กระโดดไปไม่ถึงเลย")
export const MILL = { x: MILL_X, k: 0.4, half: 338, deck: 610, hub: -945, sail: 380 };   // sail: ปลายใบพัดชี้ลงต้องซ่อนหลังขอบไม้ระเบียงพอดี ห้ามโผล่ใต้พื้น
export const MILL_DECK = GY - MILL.deck * MILL.k;   // ระดับเท้าน้องบนระเบียง
// ม้านั่งสวนพาสเทล (street-bench.js · ผู้ใช้ 24 ธ.ค. 2026) — w = กว้างทั้งตัวรวมที่วางแขน (หน่วยเมือง) · art = ความกว้างในภาพแบบ · seat/back = ความสูงที่ขึ้นไปยืนได้
export const BENCH = { w: 96, art: 1245, seat: 23, back: 55, h: 62 };
// ท่าเรือ (town-pier.js · ผู้ใช้ 24 ธ.ค. 2026) — ตัวศาลาวาดด้วยพิกเซลของภาพตัวอย่าง: k = ย่อเหลือกี่เท่า · ox/oy = กลางท่า/ระดับเท้าในภาพ
//   ที่เหลือเป็นหน่วยเมือง วัดจากกลางท่า: half = ครึ่งความกว้างพื้นไม้ · jet = ครึ่งความกว้างไม้ที่ยื่นลงน้ำ · spot = จุดยืนรอขึ้นเรือ · berth = กลางลำเรือที่จอดประจำ
//   front = ขอบหน้าพื้นไม้ (ต่ำกว่าเส้นเท้า) · tip = ขอบหน้าไม้ที่ยื่น · seat = กลางที่นั่งรอเรือ
export const PIER = { k: 0.5, ox: 886, oy: 683, half: 407, jet: 121, spot: 78, berth: 216, front: 36, tip: 64, seat: [-229, -179] };
/** ท่าเรือหนึ่งฝั่ง: ตัวท่า (จุดแวะของเรือ) + ที่นั่งรอ + จุดขึ้นเรือสองข้าง (dock · ferry = ลำที่ประจำข้างนั้น ดู ferries.js) */
const pier = (id, name, to, cx, ferry) => [
  { id: id + 'Seat', kind: 'bench', name: 'ที่นั่งรอเรือ', art: false, x: cx + PIER.seat[0] - 27, w: PIER.seat[1] - PIER.seat[0] + 54, h: 56, seats: PIER.seat.map((d) => cx + d), sitDy: 24, promptDy: 126 },
  ...[-1, 1].map((d, i) => ({ id: id + (d < 0 ? 'L' : 'R'), kind: 'dock', name, art: false, pier: id, side: d, ferry: ferry + i,
    x: d < 0 ? cx - PIER.half : cx, w: PIER.half, h: 150, doorK: (d < 0 ? PIER.half - PIER.spot : PIER.spot) / PIER.half, promptDy: 128 })),
  { id, kind: 'pier', name, to, x: cx - PIER.half, w: PIER.half * 2, h: 290 },
];
/** ของในลานปิกนิก (พิกัดของโซน) → พิกัดเมือง */
const inPark = (q) => ({ ...q, x: q.x + PICNIC_DX });
const bench = (id, name, cx, o) => ({ id, name, kind: 'bench', x: cx - BENCH.w / 2, w: BENCH.w, h: BENCH.h, ...o });

// Walking route, ordered from the bakery to the palace. The same anchors are
// used for boat stops, map icons, seating, collision and the scenery.
export const DISTRICTS = [
  {id:'pastel', x:CAFE_TABLES[1].x+CAFE_DX, name:'ลานอาหารเหมียว', icon:'🍽️', info:'นั่งใต้ร่ม สั่งอาหารที่โต๊ะ แล้วรอหุ่นยนต์แมวมาเสิร์ฟ'},
  {id:'brew', x:(POTIONS[1].x+POTIONS[2].x)/2+BREW_DX, name:'ลานน้ำยาวิเศษ', icon:'🫧', info:'หม้อต้มน้ำยา 4 ใบ ดื่มแล้ววิ่งเร็ว ตัวใหญ่ ตัวจิ๋ว หรือมีฟองสบู่'},
  {id:'mill', x:MILL.x, name:'ทุ่งกังหัน', icon:'🌾', info:'เปิดประตูกังหันลม แล้วให้ออร่าพาขึ้นไปเดินชมวิวบนระเบียง'},
  {id:'picnic', x:7640+PICNIC_DX, name:'ลานปิกนิก', icon:'🧺', info:'ปูเสื่อใต้ต้นราชพฤกษ์ นั่งชิงช้า แล้วสั่งขนมกับน้องหุ่นประจำซุ้ม'},
  {id:'roses', x:10360, name:'สวนกุหลาบ', icon:'🌹', info:'เรือนกระจกกลางสวนกุหลาบและซุ้มดอกไม้'},
  {id:'gacha', x:12220, name:'ลานกาช่าเสื้อผ้า', icon:'🎀', info:'เปิดตู้สุ่มชุดน้องแมว หรือนั่งพักข้างตู้'},
  {id:'grove', x:14330, name:'ป่าหิ่งห้อย', icon:'✨', info:'เดินชมแสงหิ่งห้อยใต้ต้นไม้ก่อนถึงประตูปราสาท'},
];
export const PLACES = [
  ...DISTRICTS.flatMap(({id,x,name}) => id === 'gacha' ? [
    {id, name, kind:'gacha', x:x-94, w:188, h:246, promptDy:158},
    ...[-1,1].map(d => ({id:'lounge'+d, name:'ม้านั่งข้างตู้', kind:'bench', art:false, x:x+218*d-46, w:92, h:50})),
  // ลานอาหาร (ผู้ใช้ 22 ธ.ค. — town/cafe/): 3 โต๊ะ โต๊ะละ 2 ที่นั่ง · จุดกลางโต๊ะอยู่ใน cafe/rules.js (ห้องออนไลน์ใช้ชุดเดียวกัน)
  ] : id === 'pastel' ? CAFE_TABLES.map((t,i) => (
    {id:'cafe'+i, name:'โต๊ะอาหาร', kind:'cafe', art:false, x:t.x+CAFE_DX-CAFE_SEAT-26, w:CAFE_SEAT*2+52, h:200, seats:[-1,1].map(d => t.x+CAFE_DX+d*CAFE_SEAT), sitDy:27, promptDy:116}
  // ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. — town/potion/): หม้อ 4 ใบ แตะหม้อหรือขวด = หน้าซื้อน้ำยาของหม้อนั้น · ป้ายอยู่เหนือขวดที่ลอย
  )) : id === 'brew' ? POTIONS.map(p => (
    {id:'pot-'+p.id, name:p.name, kind:'potion', potion:p.id, art:false, x:p.x+BREW_DX-p.w/2, w:p.w, h:p.h+84, promptDy:p.h+108}
  // กังหันลม: กดเปิดประตูล่าง = ออร่าพาขึ้นระเบียง · ประตูบนระเบียง = พาลงมา (mill-lift.js) · ม้านั่งอยู่ข้างกังหัน
  )) : id === 'mill' ? [
    {id:'mill', name:'กังหันลม', kind:'mill', art:false, x:x-52, w:104, h:112, promptDy:126},
    {id:'millTop', name:'ประตูระเบียงกังหัน', kind:'mill', art:false, x:x-44, w:88, h:104, gy:MILL_DECK, promptDy:126},
    bench('millBench', name, x+213),
  // ลานปิกนิก (ผู้ใช้ 24 ธ.ค. — town/picnic/): เสื่อ = โต๊ะ 1 · โต๊ะกลม + เบาะ = โต๊ะ 2 · ม้ายาว · ชิงช้ากับเก้าอี้ไข่ห้อยจากกิ่ง · ระยะทั้งหมดอยู่ใน picnic/spots.js
  // tapDy = แตะต่ำกว่าเส้นเท้าได้เท่านี้ (เสื่อปูอยู่บนพื้น)
  ] : id === 'picnic' ? [
    ...[['picMat','เสื่อปิกนิก',inPark(MAT)],['picTable','โต๊ะปิกนิก',inPark(TABLE)]].map(([pid,pn,q]) => (
      {id:pid, name:pn, kind:'picnic', art:false, x:q.x-q.dx-30, w:q.dx*2+60, h:74, seats:[q.x-q.dx, q.x+q.dx], sitDy:q.sit, promptDy:116, tapDy:18})),
    {id:'picBench', name:'ม้ายาวใต้ต้นคูน', kind:'bench', art:false, x:inPark(BENCH1).x-BENCH1.w/2, w:BENCH1.w, h:52, seats:[-22,22].map(d => inPark(BENCH1).x+d), sitDy:BENCH1.sit},
    {id:'picSwing', name:'ชิงช้าใต้ต้นคูน', kind:'swing', art:false, x:inPark(SWING).x-52, w:104, h:SWING.top, seats:[-22,22].map(d => inPark(SWING).x+d), sitDy:SWING.top-SWING.L, promptDy:126},
    {id:'picEgg', name:'เก้าอี้ไข่', kind:'swing', art:false, x:inPark(EGG).x-48, w:96, h:130, sitDy:EGG.top-EGG.L, promptDy:138, seatText:['นั่งเก้าอี้ไข่','ลงจากเก้าอี้ไข่']},
  ] : [bench(id, name, x)]),
  // ── ฝั่งร้านค้า ──
  { id: 'food', kind: 'shop', tab: 'food', name: 'ร้านอาหารเหมียว', x: 232 + CAFE_DX, w: 560, h: 330, doorK: 0.5, promptDy: 140, sprite: null },
  { id: 'care', kind: 'shop', tab: 'care', name: 'ร้านดูแลเหมียว', x: CARE_X, w: 608, h: 312, doorK: 0.45, promptDy: 194, sprite: null },
  // เลานจ์ของร้านอัปเกรด (ผู้ใช้ 23 ธ.ค.): ไอแพดโชว์รูมบนโต๊ะ + เก้าอี้นั่งได้จริงสองตัว — อยู่ก่อนตัวร้านในรายการ แตะโดนไอแพด/เก้าอี้ก่อนตัวตึก
  { id: 'showpad', kind: 'showpad', name: 'ไอแพดโชว์รูม', art: false, x: upg(UPG.table - 88), w: 176 * UPG.k, h: 60, promptDy: 116 },
  { id: 'showseat', kind: 'armchair', name: 'เก้าอี้เลานจ์', art: false, x: upg(UPG.table - 312), w: 624 * UPG.k, h: 100, seats: [upg(UPG.table - UPG.seat), upg(UPG.table + UPG.seat)], sitDy: 28, promptDy: 122 },
  { id: 'home', kind: 'shop', tab: 'home', name: 'ร้านอัปเกรดอุปกรณ์', x: UPG_X, w: 959, h: Math.round(298 + UPG.up * UPG.k), doorK: ((UPG.ox - UPG.left) * UPG.k) / 959, promptDy: 121, sprite: null },
  // ท่าเรือหลังใหญ่ (ผู้ใช้ 24 ธ.ค. 2026 · ภาพ town-pier.js) กว้าง 814 — ถนนช่วงนี้เป็นพื้นไม้ + น้ำเว้าเข้ามาให้เรือจอดสองข้าง ไฟอยู่ในตัวท่า
  ...pier('pierA', 'ท่าเรือฝั่งร้านค้า', 'pierB', PIER_A, 0),
  // ลานน้ำพุมาก่อนม้านั่ง = วาดก่อน (ต้นไม้ดอกในลานอยู่หลังม้านั่ง) · อ่างกว้าง 2 × FOUNT.W (ผู้ใช้ 24 ธ.ค. หลังใหม่กว้างกว่าเดิม)
  ...(FOUNTAIN_X == null ? [] : [{ id: 'fountain', kind: 'deco', name: 'ลานกลางเมือง', x: FOUNTAIN_X - 185, w: 370, h: 150 }, bench('bench1', 'ม้านั่ง', FOUNTAIN_X - 245), bench('bench2', 'ม้านั่ง', FOUNTAIN_X + 245)]),
  // ── บนสะพาน ──
  bench('bench3', 'ม้านั่งในศาลา', SX, { gy: DECK_Y, art: false }),   // วาดอยู่ในศาลา (bridge.js)
  // ── ฝั่งปราสาท ──
  { id: 'toy', kind: 'shop', tab: 'toy', name: 'ร้านของเล่น', x: 11310, w: 270, h: 280, doorK: 0.77, sprite: null },
  { id: 'exchange', kind: 'shop', tab: 'exchange', name: 'ร้านแลกของรางวัล', x: 12785, w: 265, h: 270, doorK: 0.78, sprite: null },
  ...pier('pierB', 'ท่าเรือฝั่งปราสาท', 'pierA', 13518, 2),
  { id: 'castle', kind: 'castle', name: 'ปราสาทแมวเหมียว', x: 15475, w: 760, h: 330, doorK: 0.5, sprite: null },
];
for (const p of PLACES) p.door = p.x + p.w * (p.doorK ?? 0.5);
export const placeById = (id) => PLACES.find((p) => p.id === id);
/** น้ำพุกลางเมือง (town-fountain.js · ผู้ใช้ 24 ธ.ค. 2026) — k = ย่อภาพแบบเหลือกี่เท่า · ox/oy = กลางน้ำพุ/ระดับเท้าในภาพ
 *  ที่เหลือหน่วยเมือง (ผิวยืน fnt:*): W/midR/topR = ครึ่งความกว้างอ่างใหญ่/กลาง/บน · rim/mid/top = ความสูงผิวน้ำจากพื้น · head = หัวแมว */
export const FOUNT = { k: 0.3, ox: 724, oy: 1060, W: 184, rim: 68, mid: 152, midR: 89, top: 213, topR: 49, head: 274 };
/** น้ำพุในโถงปราสาทชั้น 1 (ภาพ world.js drawFountainBody · ผิวยืน hfnt:* ใน castle-hall.js) — W/midR/topR = ครึ่งความกว้างอ่างใหญ่/กลาง/บน · rim/mid/top = ความสูงผิวน้ำจากพื้น */
export const FNT = { W: 150, rim: 46, mid: 114, midR: 64, top: 160, topR: 32 };

/** ตะเกียงริมถนน [x, มีธงห้อย | ชนิดประจำโซนร้าน, ทิศหัวโคม] — เว้นหน้าประตูร้าน
 *  'cafe' ร้านอาหาร (cafe/street-art.js) · 'care' ร้านดูแลเหมียว · 'home' ร้านอัปเกรดอุปกรณ์ (street-lamps.js · ผู้ใช้ 24 ธ.ค. · หัวโคมหันเข้าหาร้าน) */
export const LAMPS = [
  [CARE_X-51,'care'],[CARE_X+660,'care'],[3562+BREW_DX,0],[203+CAFE_DX,'cafe'],[828+CAFE_DX,'cafe'],[1890+CAFE_DX,'cafe'],
  [HOME_X-112,'home',1],[HOME_X+1024,'home',-1],   // ลานปิกนิกใช้โคมหัวแมวแขวนใต้ต้นไม้ · ท่าเรือมีโคมในตัวศาลา
  [9430,1],[9840,0],[10170,0],[10550,0],[11090,1],[11700,0],[12080,0],[12360,0],
  [12622,1],[13093,0],[13944,1],[14220,0],[14440,0],[14740,0],
];
/** รูปของตะเกียงแต่ละชนิด (หน่วยเมือง วัดจากพื้น/กลางเสา): top = ความสูงที่น้องยืนได้ · half = ครึ่งกว้างที่ยืน · glow = ความสูงดวงไฟ · arm = หัวโคมยื่นจากเสา (คูณทิศ) */
const LAMP_ART = { cafe: { top: 141, half: 9, glow: 121, arm: 0 }, care: { top: 131, half: 15, glow: 118, arm: 0 }, home: { top: 138.5, half: 14, glow: 128, arm: 25.6 } };
const LAMP_OLD = { top: 134, half: 9, glow: 115, arm: 0 };
export const lampArt = (kind) => LAMP_ART[kind] || LAMP_OLD;
export const PROPS = [
  ['cart',1951+CAFE_DX],['bush',HOME_X-56],['bush',HOME_X+992],
  ['mailbox',9510],['pot',9790],
  ['cart',10790],['crate',11190],['bush',11650],['pot',11830],['pot',12552],
  ['crate',12680],['bush',12738],['cart',13998],['bush',14680],
  ['bush',16405],['endarch',16475],
];

// ── ของเล่น ───────────────────────────────────────────────────
export const BLOCKS = { x: 10940 };                   // กองตัวต่อ ABC
export const ARCH = { x: 9620, w: 110 };             // ซุ้มดอกไม้ (ยืนบนโค้งได้) · เป็นประตูวาปไปสวนดอกไม้ (garden.js)
// ── จุดแวะของเรือ (ผู้ใช้ 31 ต.ค.) — แม่น้ำหน้าเมืองยาวตลอดแนว เรือแวะหน้าที่เหล่านี้ได้ (เรียงตาม x · เว้นช่วงสะพาน)
// x = จุดที่น้องกระโดดขึ้นฝั่ง (หน้าประตู) · pier = ท่าเรือ (เรือที่มาส่งจอดหน้าไม้ที่ยื่น ลำประจำท่าเข้าข้างของตัวเอง — ferries.js)
const BOAT_STOP_DEFS = [
  ...DISTRICTS.map(({id,name,icon}) => [id,name,icon]),
  ['food', 'ร้านอาหารเหมียว', '🍞'], ['care', 'ร้านดูแลเหมียว', '🧪'], ['home', 'ร้านอัปเกรดอุปกรณ์', '🛋️'],
  ['pierA', 'ท่าเรือฝั่งร้านค้า', '⚓'], ['fountain', 'ลานน้ำพุ', '⛲'],
  ['gardenGate', 'ซุ้มสวนดอกไม้', '🌸'], ['toy', 'ร้านของเล่น', '🧸'], ['exchange', 'ร้านแลกของรางวัล', '🏆'],
  ['pierB', 'ท่าเรือฝั่งปราสาท', '⚓'], ['castle', 'ปราสาทแมวเหมียว', '🏰'],
];
export const BOAT_STOPS = [];   // เติมหลังวางซุ้มสวน (ข้างล่าง)

// ประตูวาปไปสวนดอกไม้ในฝัน (ผู้ใช้ 31 ต.ค.) — ยืนใต้ซุ้มแล้วใช้งาน · ภาพซุ้มวาดใน play.js (art: false)
PLACES.push({ id: 'gardenGate', kind: 'gate', to: 'garden', name: 'สวนดอกไม้', x: ARCH.x, w: ARCH.w, h: 150, door: ARCH.x + ARCH.w / 2, art: false });
for (const [id, name, icon] of BOAT_STOP_DEFS) {
  const p = placeById(id) || { door: DISTRICTS.find((d) => d.id === id)?.x };
  if (p.door == null) continue;   // ที่ที่ซ่อนอยู่ (ลานน้ำพุ) = ไม่มีจุดแวะ
    // ลานอาหาร = ขึ้นฝั่งหน้าโต๊ะกลาง · ลานปิกนิก = ข้างโต๊ะ 2
  BOAT_STOPS.push({ id, name, icon, x: p.door, pier: p.kind === 'pier' ? p : null });
}
// ศาลากลางสะพาน (ผู้ใช้ 31 ต.ค.): เรือจอดข้างตอม่อฝั่งที่แล่นมา (นอกซุ้มโค้ง) แล้วน้องกระโดดขึ้นเนินสะพานข้างศาลา
//   sides.L = มาจากซ้าย · sides.R = มาจากขวา — dock = ที่เรือจอด · land = จุดลงบนพื้นสะพาน (สูงตาม groundY)
BOAT_STOPS.push({ id: 'sala', name: 'ศาลากลางสะพาน', icon: '🌉', x: SX, pier: null,
  sides: { L: { dock: SX - BRIDGE.half - 54, land: SX - 140 }, R: { dock: SX + BRIDGE.half + 54, land: SX + 140 } } });
BOAT_STOPS.sort((a, b) => a.x - b.x);
/** ช่วงของลานในเมือง [ซ้าย, ขวา]: สนามหญ้าปิกนิก (เสียงเดินบนหญ้า) · ลานหม้อน้ำยา (เห็ดเด้ง) */
export const LAWN = [PARK0 + PICNIC_DX, PARK1 + PICNIC_DX], BREW = [2680 + BREW_DX, 3640 + BREW_DX];
export const TRAMPS = [{ id: 'trampB', x: 14620 }];   // แทรมโพลีนหัวแมว เด้งสูง
// ── ดินแดนปราสาทแมวเหมียว (ผู้ใช้ 31 ต.ค.: ปราสาทคือคีย์หลักของเกม — แยกเป็นเขตชัด ๆ มีรั้ว เว้นระยะจากร้าน) ──
// gate = กลางซุ้มประตูเขต (เสาหินคู่ห่างกลาง ±120) · ถนนตั้งแต่ซุ้มไปจนสุดเมืองปูกระเบื้องหลวง
// fence = ช่วงรั้ว [x0, x1] (เว้นซุ้มประตู · ปลายรั้วสอดหลังหอมุมปราสาท) · lanterns = โคมหลวงหน้ารั้ว
// garden = ของในสวนหลวงหลังรั้ว [ชนิด, x] · ภาพทั้งหมดใน castle.js
const CAS = PLACES.find((p) => p.id === 'castle');
export const REALM = {
  gate: 14935,
  fence: [[14770,14793], [15077,CAS.x+14], [CAS.x+CAS.w-14,WORLD_W+10]],
  lanterns: [15195,15395,16315],
  garden: [
    ['cone',14780], ['sakura',15115], ['topcat',15155], ['cone',15245], ['sakura',15315], ['topcat',15405],
    ['cone',16265], ['sakura',16355], ['topcat',16435], ['sakura',16515],
  ],
};
export const TRAMP_V = 17.5;                        // แรงเด้ง (ต่อเฟรม) — สูง ~245 เกินกระโดดสองชั้น (แรงโน้มถ่วงคือ JUMP.gravity)

// ── กระโดดในเมือง (แยกจาก PHYSICS ของเกมวิ่ง — เกมวิ่งผูกกับระยะหลุม/แนวปลา ห้ามแตะ) ──
// ลอยนุ่มกว่าเกมวิ่ง เห็นตัวน้องลอยชัด · ชั้นแรก ~140 (ขึ้นกันสาดร้าน/ตะเกียงได้ทีเดียว) · สองชั้น ~220 (กำแพงปราสาท ยอดคอนโด สันหลังคาศาลา)
// ความสูงจริงต่อเฟรม ≈ v² / (2 × gravity) − v/2 (ชั้นแรก ~146 · กันสาดสูงสุด 132 ต้องเหลือเผื่อ)
export const JUMP = { gravity: 0.62, v1: -13.8, v2: -10 };
export const YARN = { x: 10800, r: 13, min: 10700, max: 11200 };   // ลูกไหมพรม (เดินชนแล้วกลิ้ง)

// แมวเจ้าของร้านไม่นั่งข้างร้านในเมืองแล้ว (ผู้ใช้ 31 ต.ค.) — อยู่ในร้านอย่างเดียว (keeper ใน interior.js)

// ── พื้นที่ยืนได้ ─────────────────────────────────────────────
/**
 * ผิวที่กระโดดขึ้นไปยืนได้ — ทะลุขึ้นจากข้างล่างได้ ยืนบนผิวด้านบน (ลากจอยลง / กด ↓ = ลงผ่าน)
 * pts = จุดเรียงตาม x ([x, y] ต่อเป็นเส้นหัก ยืนบนเนินได้) · bounce = แทรมโพลีน (ลงแล้วเด้งขึ้นด้วยแรงนี้)
 * ตัวเลขทุกชุดตรงกับภาพใน world.js / bridge.js / play.js — แก้ภาพตรงไหนต้องแก้ตรงนี้ด้วย
 */
export const flat = (id, x0, x1, y, o) => ({ id, pts: [[x0, y], [x1, y]], ...o });
/** ขอบบนวงรี (กลาง cx,cy รัศมี rx,ry) ช่วง u = a..b (−1 ซ้ายสุด · 1 ขวาสุด) */
export function arcTop(id, cx, cy, rx, ry, a, b, n = 10) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    pts.push([cx + rx * u, cy - ry * Math.sqrt(Math.max(0, 1 - u * u))]);
  }
  return { id, pts };
}
/** เส้นโค้งกำลังสอง p0 → p2 (คุมด้วย p1) */
function quad(p0, p1, p2, n = 10) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    pts.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]);
  }
  return pts;
}

function shopSurfaces(p) {
  const { x, w, id } = p, cx = x + w / 2;
  // ร้านที่วาดด้วยพิกเซลของภาพแบบ (CARE / UPG): จุดบนภาพ → เส้นยืนในโลก
  const onArt = (u) => (n, ...pts) => ({ id: id + ':' + n, pts: pts.map(([a, b]) => [p.door + (a - u.ox) * u.k, GY + (b - u.oy) * u.k]) });
  if (id === 'food') {
    // หลังคาปีกสองข้าง → กันสาดหน้าประตู → ขอบป้าย → หลังคาใหญ่ → จั่วกลาง (เส้นเดียวกับ town-restaurant.js)
    const side = (d) => [[298, -RESTO.eave - 5], [262, -162], [228, -182], [198, -198], [172, -209]].map(([a, y]) => [cx + d * a, GY + y]);
    const gable = [[99, -226], [74, -238], [55, -261], [29, -298], [0, -RESTO.peak - 9]];
    return [
      { id: 'food:wingL', pts: side(-1) }, { id: 'food:wingR', pts: side(1).reverse() },
      flat('food:awn', cx - 84, cx + 84, GY - RESTO.awn + 13),
      flat('food:roofL', cx - 148, cx - 32, GY - RESTO.ridge - 5), flat('food:roofR', cx + 32, cx + 148, GY - RESTO.ridge - 5),
      { id: 'food:gable', pts: [...gable.map(([a, y]) => [cx - a, GY + y]), ...gable.slice(0, -1).reverse().map(([a, y]) => [cx + a, GY + y])] },
    ];
  }
  if (id === 'care') {
    // พิกัดเดียวกับภาพใน town-care.js (พิกเซลของแบบ): กันสาด → กระบะดอกไม้ → หลังคาซ้าย/ขวา → ปีกหมวก → ปล่องไฟ → ยอดหมวก
    const line = onArt(CARE);
    return [
      line('crate', [36, 770], [158, 770]), { ...line('tub', [1614, 762], [1744, 762]), water: true },
      line('awn', [1028, 500], [1048, 474], [1540, 474], [1570, 500]), line('sign', [1588, 471], [1700, 471]), line('box', [1262, 398], [1474, 398]),
      line('roofL', [76, 498], [126, 466], [196, 388], [231, 316], [290, 316], [316, 288], [340, 288], [392, 305], [462, 296], [540, 260], [624, 237], [690, 242]),
      line('brimL', [514, 438], [588, 378], [646, 348]), line('brimR', [990, 350], [1052, 382], [1087, 438]),
      line('roofR', [990, 247], [1062, 247], [1146, 231], [1262, 194], [1344, 124], [1386, 124], [1446, 192], [1520, 266], [1580, 317], [1638, 372]),
      line('chim', [1040, 151], [1062, 129], [1138, 129], [1161, 151]), line('tip', [868, 24], [900, 12], [960, 10], [1006, 30]),
    ];
  }
  if (id === 'home') {
    // พิกัดเดียวกับภาพใน town-upgrade.js: หลังคาเลานจ์ → ขอบกระบะต้นไม้ → ปล่องไฟ → หลังคาโค้งกลาง → ชั้นลอย → หลังคาตู้โชว์ → ขอบป้ายชื่อ → ราวป้ายแขวน
    const line = onArt({ ...UPG, oy: UPG.oy + UPG.up });   // ทุกเส้นอยู่เหนือผนัง = เลื่อนขึ้นตาม up
    return [
      line('lounge', [-56, 360], [812, 360]), line('box', [530, 280], [792, 280]), line('chim', [679, 122], [779, 122]),
      line('tower', [780, 232], [800, 198], [830, 167], [872, 137], [922, 116], [968, 103], [1049, 91], [1126, 87], [1195, 92], [1240, 105], [1260, 126]),
      line('loft', [1244, 183], [1574, 183]), line('roof', [1240, 263], [1358, 260], [1492, 259], [1592, 262], [1685, 266], [1760, 278], [1820, 291], [1866, 307], [1888, 324]),
      line('sign', [868, 333], [1240, 333]), line('bar', [1846, 396], [1928, 396]),
    ];
  }
  if (id === 'toy') {
    // กันสาดลูกกวาด → หัวแมวยักษ์บนหลังคา
    return [flat('toy:awn', x + 10, x + w - 10, GY - 116), arcTop('toy:head', cx, GY - 182, 79, 60, -0.75, 0.75, 12)];
  }
  if (id === 'exchange') {
    // หีบสมบัติ → หลังคาเต็นท์ (ขึ้นได้ทั้งสองฝั่งถึงยอด)
    const wt = GY - 132, peak = GY - 245;
    const L = quad([x - 6, wt + 6], [cx - w * 0.2, wt - 40], [cx, peak]);
    const R = quad([cx, peak], [cx + w * 0.2, wt - 40], [x + w + 6, wt + 6]);
    return [flat('ex:chest', x - 10, x + 18, GY - 30), { id: 'ex:tent', pts: [...L, ...R.slice(1)] }];
  }
  return [];
}

function buildSurfaces() {
  const S = [];
  for (const p of PLACES) {
    if (p.kind === 'shop') S.push(...shopSurfaces(p));
    else if (p.kind === 'bench') {
      const y = p.gy ?? GY;
      if (p.id.startsWith('lounge')) S.push(flat(p.id + ':seat', p.x, p.x + p.w, y - 26));   // ม้านั่งข้างตู้กาช่า
      else if (p.id === 'picBench') S.push(flat(p.id + ':seat', p.x + 3, p.x + p.w - 3, y - p.sitDy));   // ม้ายาวไม่มีพนัก
      else S.push(flat(p.id + ':seat', p.x + 6, p.x + p.w - 6, y - BENCH.seat), flat(p.id + ':back', p.x + 14, p.x + p.w - 14, y - BENCH.back));
    } else if (p.id === 'fountain') {
      const cx = p.x + p.w / 2, { W, rim, mid, midR, top, topR, head } = FOUNT;
      // น้ำพุสามชั้น: ขอบอ่างใหญ่ → อ่างกลาง → อ่างบน → หัวแมวหิน · water = ลงแล้วน้ำกระเด็น (world.js splashAt)
      S.push(
        flat('fnt:rim', cx - W + 4, cx + W - 4, GY - rim, { water: true }), flat('fnt:bowl', cx - midR + 2, cx + midR - 2, GY - mid, { water: true }),
        flat('fnt:top', cx - topR + 1, cx + topR - 1, GY - top, { water: true }), flat('fnt:cat', cx - 13, cx + 13, GY - head),
      );
    } else if (p.kind === 'castle') {
      // ปราสาท (castle.js): แท่นรูปปั้นองครักษ์ → ทางเดินบนกำแพง (ยาวตลอดถึงหน้าป้อมประตู)
      //   → ใบเสมาป้อมประตูสองข้าง → หน้าจั่วโค้งตราโล่กลาง
      const { x, w } = p, cx = x + w / 2;
      S.push(
        flat('cas:pedL', cx - 190, cx - 146, GY - 50), flat('cas:pedR', cx + 146, cx + 190, GY - 50),
        flat('cas:wall', x + 104, x + w - 104, GY - 180),
        flat('cas:gateL', cx - 100, cx - 52, GY - 236), flat('cas:gateR', cx + 52, cx + 100, GY - 236),
        arcTop('cas:ped', cx, GY - 224, 52, 40, -0.85, 0.85, 8),
      );
    } else if (p.kind === 'pier') {
      // ท่าเรือ: เคาน์เตอร์ขายตั๋ว → หลังคาคลื่น (เส้นเดียวกับ ROOF_TOP ใน town-pier.js)
      const at = ([a, b]) => [p.door + (a - PIER.ox) * PIER.k, GY + (b - PIER.oy) * PIER.k], L = [[104, 392], [150, 367], [230, 352], [330, 344], [420, 336], [500, 313], [580, 276], [660, 236], [740, 206], [812, 193], [886, 190]];
      S.push({ id: p.id + ':desk', pts: [[1184, 606], [1428, 606]].map(at) }, { id: p.id + ':roof', pts: [...L, ...L.slice(0, -1).reverse().map(([a, b]) => [2 * PIER.ox - a, b])].map(at) });
    }
  }
  // Roof lines follow the silhouettes drawn in town-districts.js.
  for (const {id,x} of DISTRICTS) {
    if (id==='pastel') {
      // หลังร่มโต๊ะอาหาร: เส้นเดียวกับขอบร่มใน cafe/table-art.js (CANOPY / seam)
      CAFE_TABLES.forEach((t,i) => {
        const pts=[];
        for (let j=-9;j<=9;j++) {
          const u=Math.abs(j)/9, v=1-u, q=(a,b,c,d) => v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;
          pts.push([t.x+CAFE_DX+Math.sign(j)*q(0,.56*CANOPY_W,.93*CANOPY_W,CANOPY_W), GY+q(-196,-195,-167,-140)]);
        }
        S.push({id:'cafe:roof:'+i,pts});
      });
    } else if (id==='mill') {
      // ระเบียง (rail = เดินถึงราวแล้วหยุด ไม่ตก · กระโดดข้ามราว/กดลงได้) → หลังคาโดม
      const e = MILL.half*MILL.k;
      // lift = ขึ้นได้ทางออร่าเท่านั้น: กระโดดมาจากของข้าง ๆ (ม้านั่ง เสาไฟ) ผ่านหน้าระเบียงไปเฉย ๆ (floorIn ใน main.js)
      S.push(flat('mill:deck',x-e,x+e,MILL_DECK,{rail:17,lift:true}));
      S.push({...arcTop('mill:roof',x,GY+(MILL.hub-26)*MILL.k,262*MILL.k,242*MILL.k,-.97,.97,18),lift:true});
    } else if (id==='picnic') {
      // หลังคาซุ้มขนม: ชายคาคลื่น → หูแมวซ้าย → โค้งกลาง → หูแมวขวา (พิกเซลของภาพแบบ ย่อเท่าภาพใน picnic/stall.js)
      const k = STALL.w/1227, at = ([a,b]) => [STALL.x+PICNIC_DX+(a-766)*k, GY-4-(1003-b)*k];
      S.push({id:'picnic:roof', pts:[[260,176],[300,90],[338,20],[394,23],[512,102],[640,72],[767,66],[894,72],[1022,102],[1140,23],[1196,20],[1234,90],[1274,176]].map(at)});
    } else if (id==='roses') {
      S.push(arcTop('roses:dome',x,GY-129,136,113,-.98,.98,20));
    } else if (id==='gacha') {
      S.push(arcTop('gacha:top',x,GY-218,64,24,-.83,.83));
      for (const d of [-1,1]) {
        S.push(arcTop('lounge:arch:'+d,x+218*d,GY-89,61,61,-.94,.94));
      }
    }
  }
  for (const [x, k, dir = 1] of LAMPS) { const a = lampArt(k), h = x + a.arm * dir; S.push(flat('lamp:' + x, h - a.half, h + a.half, GY - a.top)); }
  for (const [k, x] of PROPS) {
    if (k === 'crate') S.push(flat('crate:' + x, x - 22, x + 22, GY - 40), flat('crate2:' + x, x - 4, x + 26, GY - 70));
    else if (k === 'sign') S.push(flat('sign:' + x, x - 26, x + 28, GY - 56));
    else if (k === 'mailbox') S.push(flat('mail:' + x, x - 13, x + 13, GY - 64));
    else if (k === 'cart') S.push(flat('cart:' + x, x - 34, x + 30, GY - 46));
    else if (k === 'endarch') S.push(arcTop('end:' + x, x, GY - 100, 44, 44, -0.7, 0.7, 6));
  }
  // ซุ้มทางเข้าเมือง (ป้ายบนสุด)
  S.push(flat('welcome', 16, 194, GY - 176));
  // ซุ้มประตูดินแดนปราสาท: คานป้ายสองข้าง + หัวแมวโค้งกลาง · โคมหลวง (ยอดมงกุฎ)
  const g = REALM.gate;
  S.push(flat('realm:l', g - 120, g - 44, GY - 180), arcTop('realm:crest', g, GY - 178, 52, 30, -0.85, 0.85, 8), flat('realm:r', g + 44, g + 120, GY - 180));
  for (const lx of REALM.lanterns) S.push(flat('rlamp:' + lx, lx - 9, lx + 9, GY - 154));
  // สะพาน: ศาลา (ชายคาล่าง → ชั้นบน → สัน) + รูปปั้นแมวเฝ้าหัวสะพาน
  const { low, up, eave } = SALA;
  S.push({ id: 'sala:roof', pts: [
    [SX - low.w0, eave], [SX - low.w1, eave - low.rise], [SX - up.w1, up.top],
    [SX + up.w1, up.top], [SX + low.w1, eave - low.rise], [SX + low.w0, eave],
  ] });
  for (const s of STATUES) S.push(flat('stat:' + s.x, s.x - 21, s.x + 21, GY - 40), flat('stat:h' + s.x, s.x - 11, s.x + 11, GY - 116));
  // ของเล่น
  const b = BLOCKS.x;
  S.push(flat('blk:1', b - 45, b + 45, GY - 30), flat('blk:2', b - 30, b + 30, GY - 60), flat('blk:3', b - 15, b + 15, GY - 90));
  S.push(arcTop('arch', ARCH.x + ARCH.w / 2, GY - 96, ARCH.w / 2, 56, -0.8, 0.8, 8));
  for (const tr of TRAMPS) S.push(flat(tr.id, tr.x - 30, tr.x + 30, GY - 24, { bounce: TRAMP_V }));
  for (const s of S) { s.x0 = s.pts[0][0]; s.x1 = s.pts[s.pts.length - 1][0]; }
  return S;
}
export const SURFACES = buildSurfaces();

/** ความสูงผิว s ตรง x (null = ไม่อยู่ในช่วงผิว) */
export function surfY(s, x) {
  if (x < s.x0 || x > s.x1) return null;
  const P = s.pts, dy = s.dy || 0;   // dy = ผิวนุ่มที่กำลังยุบ (เห็ด/ทิวลิปในสวน garden.js)
  for (let i = 1; i < P.length; i++) {
    if (x <= P[i][0]) {
      const [ax, ay] = P[i - 1], [bx, by] = P[i];
      return dy + (bx === ax ? Math.min(ay, by) : ay + ((by - ay) * (x - ax)) / (bx - ax));
    }
  }
  return dy + P[P.length - 1][1];
}
