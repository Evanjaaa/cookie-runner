// src/town/layout.js
// ─────────────────────────────────────────────────────────────
// ผังเมืองแมวเหมียว — ตำแหน่งทุกอย่าง + พื้นที่ยืนได้ (ชุดเดียวที่ภาพ world/bridge/play และฟิสิกส์ใน main ใช้ร่วมกัน)
//
// ขยายเมือง (ผู้ใช้ 31 ต.ค.): แม่น้ำคั่นกลางเมือง · สะพานไทยโค้งมีศาลากลาง (แต่งสไตล์ปราสาทแมวเหมียว) · เรือทางลัด
//   ฝั่งร้านค้า (ซ้าย): ร้านอาหารเหมียว ร้านดูแลเหมียว ลานหม้อน้ำยา ร้านอัปเกรด · ท่าเรือ · ลานน้ำพุ · สนามเด็กเล่น
//   ฝั่งปราสาท (ขวา): สวนดอกไม้ · ร้านของเล่น ร้านแลกของรางวัล · ท่าเรือ · ปราสาท
//   กระโดดขึ้นไปยืนบนของได้ (หลังคาร้าน กันสาด ม้านั่ง น้ำพุ ศาลา คอนโดแมว ...) — ดู SURFACES
//
// หน่วยโลก: สูง 420 (เท่าจอเกม) · เท้าน้องบนถนนอยู่ที่ GY · y มากขึ้น = ลงล่าง
// ─────────────────────────────────────────────────────────────

import { POTIONS } from './potion/potions.js';
import { TABLES as CAFE_TABLES, SEAT_DX as CAFE_SEAT, CANOPY_W } from './cafe/rules.js';

export const H = 420;
export const GY = 330;            // เส้นเท้าน้อง = ขอบหลังของถนน
export const ROAD_B = 382;        // ขอบหน้าถนน → คันหิน → แม่น้ำหน้าเมือง
export const DEPTH = ROAD_B - GY; // ความลึกของถนน/พื้นสะพาน (หลัง → หน้า)
export const WORLD_W = 16015;     // ท้ายเมือง = ดินแดนปราสาทแมวเหมียว (REALM ข้างล่าง · ภาพ castle.js)
export const START_X = 150;
// 23 ธ.ค. 2026: แทรกที่ดินเพิ่ม 1,300 หลังร้านดูแลเหมียว (วางหม้อน้ำยา 4 ใบ) — ทุกอย่างตั้งแต่ทุ่งกังหันไปทางขวาเลื่อน +1300 เท่ากันหมด

// ── สะพาน ─────────────────────────────────────────────────────
// พื้นสะพานโค้งขึ้นจากถนนสองฝั่ง (ทางลาดนุ่ม smoothstep) แล้วราบตรงกลางที่ศาลาตั้ง · แม่น้ำลอดใต้ช่วง rx ± half
export const BRIDGE = { x0: 8080, x1: 8820, ramp: 250, rise: 88, rx: 8450, half: 150 };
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
 *       pier (ท่าเรือ — ล่องเรือไป to) · swing (ชิงช้า) · box (กล่องกระดาษ มุดได้)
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

// Walking route, ordered from the bakery to the palace. The same anchors are
// used for boat stops, map icons, seating, collision and the scenery.
export const DISTRICTS = [
  {id:'pastel', x:CAFE_TABLES[1].x, name:'ลานอาหารเหมียว', icon:'🍽️', info:'นั่งใต้ร่ม สั่งอาหารที่โต๊ะ แล้วรอหุ่นยนต์แมวมาเสิร์ฟ'},
  {id:'brew', x:(POTIONS[1].x+POTIONS[2].x)/2, name:'ลานน้ำยาวิเศษ', icon:'🫧', info:'หม้อต้มน้ำยา 4 ใบ ดื่มแล้ววิ่งเร็ว ตัวใหญ่ ตัวจิ๋ว หรือมีฟองสบู่'},
  {id:'mill', x:3820, name:'ทุ่งกังหัน', icon:'🌾', info:'ชมกังหันลมและทุ่งดอกไม้ข้างโรงช่าง'},
  {id:'quay', x:7400, name:'ลานริมน้ำ', icon:'🪷', info:'พักในศาลาริมสระบัวก่อนข้ามสะพาน'},
  {id:'roses', x:9840, name:'สวนกุหลาบ', icon:'🌹', info:'เรือนกระจกกลางสวนกุหลาบและซุ้มดอกไม้'},
  {id:'gacha', x:11700, name:'ลานกาช่าเสื้อผ้า', icon:'🎀', info:'เปิดตู้สุ่มชุดน้องแมว หรือนั่งพักข้างตู้'},
  {id:'grove', x:13810, name:'ป่าหิ่งห้อย', icon:'✨', info:'เดินชมแสงหิ่งห้อยใต้ต้นไม้ก่อนถึงประตูปราสาท'},
];
export const PLACES = [
  ...DISTRICTS.flatMap(({id,x,name}) => id === 'gacha' ? [
    {id, name, kind:'gacha', x:x-94, w:188, h:246, promptDy:158},
    ...[-1,1].map(d => ({id:'lounge'+d, name:'ม้านั่งข้างตู้', kind:'bench', art:false, x:x+218*d-46, w:92, h:50})),
  // ลานอาหาร (ผู้ใช้ 22 ธ.ค. — town/cafe/): 3 โต๊ะ โต๊ะละ 2 ที่นั่ง · จุดกลางโต๊ะอยู่ใน cafe/rules.js (ห้องออนไลน์ใช้ชุดเดียวกัน)
  ] : id === 'pastel' ? CAFE_TABLES.map((t,i) => (
    {id:'cafe'+i, name:'โต๊ะอาหาร', kind:'cafe', art:false, x:t.x-CAFE_SEAT-26, w:CAFE_SEAT*2+52, h:200, seats:[t.x-CAFE_SEAT, t.x+CAFE_SEAT], sitDy:27, promptDy:116}
  // ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. — town/potion/): หม้อ 4 ใบ แตะหม้อหรือขวด = หน้าซื้อน้ำยาของหม้อนั้น · ป้ายอยู่เหนือขวดที่ลอย
  )) : id === 'brew' ? POTIONS.map(p => (
    {id:'pot-'+p.id, name:p.name, kind:'potion', potion:p.id, art:false, x:p.x-p.w/2, w:p.w, h:p.h+84, promptDy:p.h+108}
  )) : [{id, name, kind:'bench', x:x-46, w:92, h:50}]),
  // ── ฝั่งร้านค้า ──
  { id: 'food', kind: 'shop', tab: 'food', name: 'ร้านอาหารเหมียว', x: 232, w: 560, h: 330, doorK: 0.5, promptDy: 140, sprite: null },
  { id: 'care', kind: 'shop', tab: 'care', name: 'ร้านดูแลเหมียว', x: 2062, w: 608, h: 312, doorK: 0.45, promptDy: 194, sprite: null },
  { id: 'home', kind: 'shop', tab: 'home', name: 'ร้านอัปเกรดอุปกรณ์', x: 4210, w: 260, h: 270, doorK: 0.78, sprite: null },
  // ท่าเรือ (ผู้ใช้ 31 ต.ค. อัปเกรด — ศาลาท่าเรือ + พื้นท่ากว้าง · ภาพ play.js drawPier ขยาย PIER_S) กว้าง 240
  //   เว้นระยะจากร้าน/ม้านั่งข้าง ๆ ราว 50 · เสาโคมท่าเรือแทนตะเกียงถนน
  { id: 'pierA', kind: 'pier', name: 'ท่าเรือฝั่งร้านค้า', to: 'pierB', x: 4740, w: 240, h: 70, doorK: 0.5 },
  // ลานน้ำพุมาก่อนม้านั่ง = วาดก่อน (ต้นไม้ดอกในลานอยู่หลังม้านั่ง) · อ่างกว้าง 2 × FNT.W (ผู้ใช้ 31 ต.ค. ขอให้กว้างขึ้น)
  { id: 'fountain', kind: 'deco', name: 'ลานกลางเมือง', x: 5315, w: 310, h: 150 },
  { id: 'bench1', kind: 'bench', name: 'ม้านั่ง', x: 5231, w: 72, h: 46 },
  { id: 'bench2', kind: 'bench', name: 'ม้านั่ง', x: 5637, w: 72, h: 46 },
  { id: 'swing', kind: 'swing', name: 'ชิงช้า', x: 6240, w: 100, h: 156, doorK: 0.5 },
  { id: 'box', kind: 'box', name: 'กล่องกระดาษ', x: 6700, w: 70, h: 50, doorK: 0.5 },
  // ── บนสะพาน ──
  { id: 'bench3', kind: 'bench', name: 'ตั่งในศาลา', x: SX - 36, w: 72, h: 46, gy: DECK_Y, art: false },
  // ── ฝั่งปราสาท ──
  { id: 'toy', kind: 'shop', tab: 'toy', name: 'ร้านของเล่น', x: 10790, w: 270, h: 280, doorK: 0.77, sprite: null },
  { id: 'exchange', kind: 'shop', tab: 'exchange', name: 'ร้านแลกของรางวัล', x: 12400, w: 265, h: 270, doorK: 0.78, sprite: null },
  { id: 'pierB', kind: 'pier', name: 'ท่าเรือฝั่งปราสาท', to: 'pierA', x: 12950, w: 240, h: 70, doorK: 0.5 },
  { id: 'castle', kind: 'castle', name: 'ปราสาทแมวเหมียว', x: 14955, w: 760, h: 330, doorK: 0.5, sprite: null },
];
for (const p of PLACES) p.door = p.x + p.w * (p.doorK ?? 0.5);
export const placeById = (id) => PLACES.find((p) => p.id === id);
/** น้ำพุสามชั้น (ภาพ world.js drawPlaza · ผิวยืน fnt:* ข้างล่าง ใช้ชุดเดียวกัน) — W/midR/topR = ครึ่งความกว้างอ่างใหญ่/กลาง/บน · rim/mid/top = ความสูงผิวน้ำจากพื้น */
export const FNT = { W: 150, rim: 46, mid: 114, midR: 64, top: 160, topR: 32 };

/** ตะเกียงริมถนน [x, มีธงห้อย | 'cafe' = เสาไฟหูแมวประจำโซนร้านอาหาร (cafe/street-art.js)] — เว้นหน้าประตูร้าน */
export const LAMPS = [
  [203,'cafe'],[828,'cafe'],[1890,'cafe'],[2011,1],[2722,1],[3562,0],[3877,0],[4070,1],[4570,0],
  [5100,1],[5830,1],[6100,0],[6850,1],[7170,0],[7630,0],[7990,0],
  [8910,1],[9320,0],[9650,0],[10030,0],[10570,1],[11180,0],[11560,0],[11840,0],
  [12220,1],[12770,0],[13290,1],[13700,0],[13920,0],[14220,0],
];
export const PROPS = [
  ['cart',1951],['bush',4120],['barrel',4520],
  ['bush',4660],['mailbox',5020],['sign',5785],['bush',6190],['cart',6625],
  ['pot',6920],['bush',7790],['sign',7920],['mailbox',8990],['pot',9270],
  ['cart',10270],['crate',10670],['bush',11130],['pot',11310],['pot',12090],
  ['bush',12310],['crate',12830],['cart',13400],['bush',14160],
  ['bush',15885],['endarch',15955],
];

// ── ของเล่น ───────────────────────────────────────────────────
export const TOWER = { x: 5950 };                    // คอนโดแมว (ปีนขึ้นชั้น ๆ ได้)
export const BLOCKS = { x: 10420 };                   // กองตัวต่อ ABC
export const ARCH = { x: 9100, w: 110 };             // ซุ้มดอกไม้ (ยืนบนโค้งได้) · เป็นประตูวาปไปสวนดอกไม้ (garden.js)
// ── จุดแวะของเรือ (ผู้ใช้ 31 ต.ค.) — แม่น้ำหน้าเมืองยาวตลอดแนว เรือแวะหน้าที่เหล่านี้ได้ (เรียงตาม x · เว้นช่วงสะพาน)
// x = จุดที่น้องกระโดดขึ้นฝั่ง (หน้าประตู) · pier = ท่าเรือ (เรือจอดข้างท่าตาม mooredX ใน play.js)
const BOAT_STOP_DEFS = [
  ...DISTRICTS.map(({id,name,icon}) => [id,name,icon]),
  ['food', 'ร้านอาหารเหมียว', '🍞'], ['care', 'ร้านดูแลเหมียว', '🧪'], ['home', 'ร้านอัปเกรดอุปกรณ์', '🔨'],
  ['pierA', 'ท่าเรือฝั่งร้านค้า', '⚓'], ['fountain', 'ลานน้ำพุ', '⛲'], ['swing', 'สนามเด็กเล่น', '🎠'],
  ['gardenGate', 'ซุ้มสวนดอกไม้', '🌸'], ['toy', 'ร้านของเล่น', '🧸'], ['exchange', 'ร้านแลกของรางวัล', '🏆'],
  ['pierB', 'ท่าเรือฝั่งปราสาท', '⚓'], ['castle', 'ปราสาทแมวเหมียว', '🏰'],
];
export const BOAT_STOPS = [];   // เติมหลังวางซุ้มสวน (ข้างล่าง)

// ประตูวาปไปสวนดอกไม้ในฝัน (ผู้ใช้ 31 ต.ค.) — ยืนใต้ซุ้มแล้วใช้งาน · ภาพซุ้มวาดใน play.js (art: false)
PLACES.push({ id: 'gardenGate', kind: 'gate', to: 'garden', name: 'สวนดอกไม้', x: ARCH.x, w: ARCH.w, h: 150, door: ARCH.x + ARCH.w / 2, art: false });
for (const [id, name, icon] of BOAT_STOP_DEFS) {
  const p = placeById(id) || { door: DISTRICTS.find((d) => d.id === id).x };   // ลานอาหาร = ขึ้นฝั่งหน้าโต๊ะกลาง
  BOAT_STOPS.push({ id, name, icon, x: p.door, pier: p.kind === 'pier' ? p : null });
}
// ศาลากลางสะพาน (ผู้ใช้ 31 ต.ค.): เรือจอดข้างตอม่อฝั่งที่แล่นมา (นอกซุ้มโค้ง) แล้วน้องกระโดดขึ้นเนินสะพานข้างศาลา
//   sides.L = มาจากซ้าย · sides.R = มาจากขวา — dock = ที่เรือจอด · land = จุดลงบนพื้นสะพาน (สูงตาม groundY)
BOAT_STOPS.push({ id: 'sala', name: 'ศาลากลางสะพาน', icon: '🌉', x: SX, pier: null,
  sides: { L: { dock: SX - BRIDGE.half - 54, land: SX - 140 }, R: { dock: SX + BRIDGE.half + 54, land: SX + 140 } } });
BOAT_STOPS.sort((a, b) => a.x - b.x);
export const TRAMPS = [{ id: 'trampA', x: 6490 }, { id: 'trampB', x: 14100 }];   // แทรมโพลีนหัวแมว เด้งสูง
// ── ดินแดนปราสาทแมวเหมียว (ผู้ใช้ 31 ต.ค.: ปราสาทคือคีย์หลักของเกม — แยกเป็นเขตชัด ๆ มีรั้ว เว้นระยะจากร้าน) ──
// gate = กลางซุ้มประตูเขต (เสาหินคู่ห่างกลาง ±120) · ถนนตั้งแต่ซุ้มไปจนสุดเมืองปูกระเบื้องหลวง
// fence = ช่วงรั้ว [x0, x1] (เว้นซุ้มประตู · ปลายรั้วสอดหลังหอมุมปราสาท) · lanterns = โคมหลวงหน้ารั้ว
// garden = ของในสวนหลวงหลังรั้ว [ชนิด, x] · ภาพทั้งหมดใน castle.js
const CAS = PLACES.find((p) => p.id === 'castle');
export const REALM = {
  gate: 14415,
  fence: [[14250,14273], [14557,CAS.x+14], [CAS.x+CAS.w-14,WORLD_W+10]],
  lanterns: [14675,14875,15795],
  garden: [
    ['cone',14260], ['sakura',14595], ['topcat',14635], ['cone',14725], ['sakura',14795], ['topcat',14885],
    ['cone',15745], ['sakura',15835], ['topcat',15915], ['sakura',15995],
  ],
};
export const TRAMP_V = 17.5;                        // แรงเด้ง (ต่อเฟรม) — สูง ~245 เกินกระโดดสองชั้น (แรงโน้มถ่วงคือ JUMP.gravity)

// ── กระโดดในเมือง (แยกจาก PHYSICS ของเกมวิ่ง — เกมวิ่งผูกกับระยะหลุม/แนวปลา ห้ามแตะ) ──
// ลอยนุ่มกว่าเกมวิ่ง เห็นตัวน้องลอยชัด · ชั้นแรก ~140 (ขึ้นกันสาดร้าน/ตะเกียงได้ทีเดียว) · สองชั้น ~220 (กำแพงปราสาท ยอดคอนโด สันหลังคาศาลา)
// ความสูงจริงต่อเฟรม ≈ v² / (2 × gravity) − v/2 (ชั้นแรก ~146 · กันสาดสูงสุด 132 ต้องเหลือเผื่อ)
export const JUMP = { gravity: 0.62, v1: -13.8, v2: -10 };
export const YARN = { x: 10280, r: 13, min: 10180, max: 10680 };   // ลูกไหมพรม (เดินชนแล้วกลิ้ง)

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
    const at = ([a, b]) => [p.door + (a - CARE.ox) * CARE.k, GY + (b - CARE.oy) * CARE.k], line = (n, ...pts) => ({ id: 'care:' + n, pts: pts.map(at) });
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
    // เตาหลอม → หลังคาจั่ว → ยอดปล่องไฟ · ถังไม้หน้าร้าน
    const fx = x + 52;
    return [
      arcTop('home:forge', fx, GY - 58, 34, 34, -0.7, 0.7, 6),
      { id: 'home:roof', pts: [[x - 10, GY - 156], [cx, GY - 262], [x + w + 10, GY - 156]] },
      flat('home:chim', x + 30, x + 66, GY - 258),
      flat('home:barrel', x + w - 16, x + w + 4, GY - 31),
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
      S.push(flat(p.id + ':seat', p.x, p.x + p.w, y - 26));
      if (p.art !== false) S.push(flat(p.id + ':back', p.x + 2, p.x + p.w - 2, y - 50));
    } else if (p.id === 'fountain') {
      const cx = p.x + p.w / 2, { W, rim, mid, midR, top, topR } = FNT;
      // น้ำพุสามชั้น: ขอบอ่างใหญ่ → อ่างกลาง → อ่างบน → หัวแมวหิน · water = ลงแล้วน้ำกระเด็น (world.js splashAt)
      S.push(
        flat('fnt:rim', cx - W + 4, cx + W - 4, GY - rim, { water: true }), flat('fnt:bowl', cx - midR + 2, cx + midR - 2, GY - mid, { water: true }),
        flat('fnt:top', cx - topR + 1, cx + topR - 1, GY - top, { water: true }), flat('fnt:cat', cx - 9, cx + 9, GY - 207),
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
      // ศาลาท่าเรือ: หลังคาจั่ว (ปีนขึ้นสันได้) · ยอดเสาโคมท่าเรือ (play.js drawPier)
      const d = p.door, side = Math.sign(PLACES.find((q) => q.id === p.to).door - d);
      S.push({ id: p.id + ':roof', pts: [[d - 90, GY - 128], [d, GY - 178], [d + 90, GY - 128]] }, flat(p.id + ':lamp', d + side * 105 - 11, d + side * 105 + 11, GY - 155));
    } else if (p.kind === 'box') S.push(flat('box:top', p.x + 4, p.x + p.w - 4, GY - 44));
    else if (p.kind === 'swing') S.push(flat('swing:beam', p.x - 4, p.x + p.w + 4, GY - 156));
  }
  // Roof lines follow the silhouettes drawn in town-districts.js.
  for (const {id,x} of DISTRICTS) {
    if (id==='pastel') {
      // หลังร่มโต๊ะอาหาร: เส้นเดียวกับขอบร่มใน cafe/table-art.js (CANOPY / seam)
      CAFE_TABLES.forEach((t,i) => {
        const pts=[];
        for (let j=-9;j<=9;j++) {
          const u=Math.abs(j)/9, v=1-u, q=(a,b,c,d) => v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d;
          pts.push([t.x+Math.sign(j)*q(0,.56*CANOPY_W,.93*CANOPY_W,CANOPY_W), GY+q(-196,-195,-167,-140)]);
        }
        S.push({id:'cafe:roof:'+i,pts});
      });
    } else if (id==='mill') {
      S.push(flat('mill:balcony',x-171,x-39,GY-100));
      S.push(flat('mill:eaves',x-165,x-45,GY-174));
      S.push({id:'mill:roof',pts:[[x-162,GY-169],[x-149,GY-201],[x-125,GY-227],
        [x-105,GY-239],[x-85,GY-227],[x-61,GY-201],[x-48,GY-169]]});
    } else if (id==='quay') {
      S.push(arcTop('quay:dome',x,GY-140,157,77,-.96,.96,18));
    } else if (id==='roses') {
      S.push(arcTop('roses:dome',x,GY-129,136,113,-.98,.98,20));
    } else if (id==='gacha') {
      S.push(arcTop('gacha:top',x,GY-218,64,24,-.83,.83));
      for (const d of [-1,1]) {
        S.push(arcTop('lounge:arch:'+d,x+218*d,GY-89,61,61,-.94,.94));
      }
    }
  }
  for (const [x, k] of LAMPS) S.push(flat('lamp:' + x, x - 9, x + 9, GY - (k === 'cafe' ? 141 : 134)));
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
  const t = TOWER.x;
  S.push(
    flat('tw:1', t - 44, t + 6, GY - 48), flat('tw:2', t - 6, t + 46, GY - 96),
    flat('tw:3', t - 42, t + 8, GY - 144), flat('tw:top', t - 22, t + 22, GY - 186),
  );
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
