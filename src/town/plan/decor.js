// src/town/plan/decor.js
// ─────────────────────────────────────────────────────────────
// ของตกแต่งที่วางได้ทั้งเมืองจากหน้าจัดเมือง (ผู้ใช้ 26 ธ.ค. 2026): ต้นไม้ พุ่มกุหลาบ รั้ว รูปปั้น โคมหลวง ฯลฯ
//   ใช้ภาพชุดเดียวกับที่มีในเมืองแล้ว ไม่กระทบระบบเกม · ชื่อ/ช่วงขนาดอยู่ใน pieces.js (ชนิด d-*)
//   art: box = [ซ้าย บน กว้าง สูง] หน่วยเมือง (0,0 = กลางโคน ระดับพื้น) · draw = ภาพนิ่ง (อบครั้งเดียว) · sway = เอนตามลม
//        live = วาดสด (มีลมของตัวเอง) · lights = โคมที่ติดตอนค่ำ [x, y, รัศมี, แรง]
//        bob = ลอยน้ำขึ้นลง · rock = โคลงตัว · wave = วงน้ำรอบตัว [x, y, กว้างครึ่ง, สูงครึ่ง]
// ─────────────────────────────────────────────────────────────
import { GY, DECOR, walkDip } from '../layout.js';
import { PIECES, depthOf, rowOf } from './pieces.js';
import { PROP_ART } from './props/index.js';
import { bake, put, scaleOf } from '../picnic/bake.js';
import { drawTree, wind } from '../picnic/trees.js';
import { _art } from '../picnic/props.js';
import { LEFT, RIGHT, clumpArt } from '../grove/trees.js';
import { hangArt, hangGlow, groundArt } from '../grove/props.js';
import { tree, meadow } from '../town-grove.js';
import { bush, hedge, rose, bud, leaves } from '../rose-flora.js';
import { pickets, tulip } from '../town-districts.js';
import { fence } from '../playland/art-land.js';
import { statue } from '../sala-bridge.js';
import { drawRoyalLampAt } from '../castle.js';
import { shroom } from '../potion/art.js';
import { E } from '../cafe/parts.js';

const shade = (c, w, h = 5) => E(c, 0, 1, w, h, 'rgba(70,45,90,.2)');
// ── ต้นไม้ม่วง/เขียวของป่าหิ่งห้อย พร้อมโคมกับดาวที่ห้อย ──
const GK = 0.34, big = (T) => ({
  box: T === LEFT ? [-112, -290, 282, 300] : [-172, -296, 296, 306], sway: 0.012,
  draw(c) {
    shade(c, 62, 6); c.scale(GK, GK); c.translate(-T.base, -850);
    for (const s of T.back) clumpArt(c, s); T.trunk(c); for (const s of T.front) clumpArt(c, s); groundArt(c, T);
    for (const h of T.hang) { c.save(); c.translate(h.x, h.y); hangArt(c, h); c.restore(); }
  },
  lights: T.hang.map((h) => [(h.x - T.base) * GK, (h.y + hangGlow(h) - 850) * GK, 46, 0.6]),
});
const round = (pink) => ({ box: [-92, -214, 184, 220], sway: 0.016, draw(c) { shade(c, 34); tree(c, 0, -122, 70, pink, 0, pink); } });
const cassia = (i, box) => ({ box, live: (c, wx, t, K) => { shade(c, 58, 6); drawTree(c, i, wx, t, undefined, K); } });
const RK = 0.4;
/** ดอกกุหลาบบนพุ่ม [x, y, รัศมี, สี] (พิกเซลชุดกุหลาบ) */
const roses = (c, list) => list.forEach(([x, y, r, key], i) => { leaves(c, [[x - r * 0.7, y + r * 0.5, 150, r * 0.9], [x + r * 0.7, y + r * 0.5, 30, r * 0.9]]); rose(c, x, y, r, key, i * 0.7); });

export const ART = {
  sakura: round(true), leafy: round(false),
  cassia1: cassia(0, [-222, -312, 446, 320]), cassia2: cassia(1, [-122, -302, 256, 310]), cassia3: cassia(2, [-154, -308, 550, 316]),
  violet: big(LEFT), mint: big(RIGHT),
  rosebush: { box: [-46, -64, 92, 70], draw(c) {
    shade(c, 34, 4); c.scale(RK, RK); bush(c, 0, -62, 92, 74, 0, 3); bush(c, -52, -34, 48, 42, 0, 5); bush(c, 54, -32, 46, 40, 0, 7);
    roses(c, [[-44, -92, 22, 'pink'], [24, -104, 25, 'cream'], [66, -58, 21, 'pink'], [-2, -56, 24, 'peach'], [-68, -38, 20, 'cream'], [38, -22, 18, 'pink']]);
    for (const [x, y, r] of [[-14, -124, 11], [-84, -66, 9], [82, -86, 10]]) bud(c, x, y, r, 'pink', x * 0.01);
  } },
  rosehedge: { box: [-86, -44, 172, 50], draw(c) {
    shade(c, 78, 4); c.scale(RK, RK); hedge(c, -198, 198, 0, 62, 4, 20);
    roses(c, Array.from({ length: 9 }, (_, i) => [-168 + i * 42, -58 - 16 * Math.sin(i * 2.1), 17 + 4 * Math.sin(i * 3.3), ['pink', 'cream', 'peach'][i % 3]]));
  } },
  meadow: { box: [-78, -32, 156, 38], draw(c) { for (const [x, w, s] of [[-30, 78, 5], [28, 84, 9], [0, 70, 2]]) meadow(c, x, 1, w, s); } },
  fence: { box: [-72, -50, 144, 54], draw(c) { shade(c, 66, 3); c.translate(-68, 0); fence(c, 136); } },
  picket: { box: [-84, -62, 168, 66], draw(c) { shade(c, 76, 3); pickets(c, -82, 162); for (let i = 0; i < 16; i++) tulip(c, -72 + i * 9.6, -32 + 12 * Math.sin(i * 2.6), i); } },
  statue: { box: [-62, -168, 124, 180], draw(c) { c.translate(0, -GY); statue(c, 0, 1); } },
  royal: { box: [-34, -164, 68, 170], draw(c) { shade(c, 16, 3); drawRoyalLampAt(c, 0, 0, 1, 0); }, lights: [[0, -142, 95, 1]] },
  spots: { box: [-46, -52, 92, 58], draw(c) { for (const [x, col, h, w] of [[-26, 'purple', 13, 14], [22, 'orange', 12, 13], [-2, 'pink', 26, 18], [36, 'blue', 7, 9]]) { c.save(); c.translate(x, 0); shroom(c, col, h, w); c.restore(); } } },
  basket: { box: [-40, -46, 80, 52], draw(c) { _art.openBasket(c); } },
  ...PROP_ART,   // ของประดับฉาก 35 ชิ้น + ก้อนหินเล็ก (plan/props/)
};

/** วงน้ำแผ่ออกจากตัวที่ลอยอยู่: เส้นโค้งซ้าย ขวา หน้า จางไปตามระยะ */
function ripples(c, list, x, t) {
  c.lineWidth = 1.2; c.lineCap = 'round';
  for (const [rx, ry, w, h] of list) for (const n of [0, 0.5]) {
    const p = (t * 0.0042 + n + Math.abs(x * 0.137 + rx * 0.31) % 1) % 1, k = 1 + 0.4 * p, a = 0.62 * Math.min(1, p * 5) * (1 - p);
    if (a < 0.02) continue; c.strokeStyle = `rgba(255,255,255,${a})`;
    for (const [u, v] of [[-0.42, 0.5], [1.05, 1.95], [2.64, 3.56]]) { c.beginPath(); c.ellipse(rx, ry, w * k, h * k, 0, u, v); c.stroke(); }
  }
}

/** วาดของตกแต่งหนึ่งชิ้น · c อยู่ที่กลางโคนแล้ว (ยังไม่กลับด้าน/ย่อ) · q = ชิ้นในผัง */
export function drawDecorArt(c, id, q, t) {
  const A = ART[id], s = q.s || 1;
  c.save(); c.scale(q.f ? -s : s, s); c.lineCap = c.lineJoin = 'round';
  if (A.live) A.live(c, q.x, t);
  else {
    if (A.wave) ripples(c, A.wave, q.x, t);
    if (A.bob) { const a = t * 0.035 + q.x * 0.021; c.translate(0, Math.sin(a) * A.bob); if (A.rock) c.rotate(Math.sin(a * 0.8 + 1) * A.rock); }
    if (A.sway) c.transform(1, 0, -A.sway * wind(q.x, t), 1, 0, 0);   // เอนจากโคน โคนอยู่กับที่
    // ขนาดต่างกันหลายชิ้นใช้ภาพแยกกัน ไม่อบทับกันทุกเฟรม
    const k = Math.round(scaleOf(c) * 50) / 50; put(c, bake(`decor:${id}:${k}`, A.box, k, A.draw));
  }
  c.restore();
}
const reach = (q) => { const b = ART[PIECES[q.t].art].box, s = q.s || 1; return Math.max(-b[0], b[0] + b[2]) * s + 6; };
/** ของสูงที่วางล้ำมาหน้าทางเดิน = บังตัวน้องได้ จึงวาดหลังน้อง */
const tall = (q, dip) => { const P = PIECES[q.t], y = depthOf(q) - dip; return !P.water && !P.flat && y > 6 && -ART[P.art].box[1] * (q.s || 1) > y; };
/** ลำดับชั้นภาพของของตกแต่ง (หน้าจัดเมืองใช้ตัวเดียวกัน): หลังร้าน → แบนบนพื้น → หลังไปหน้า → หน้าตัวน้อง · dip = เส้นเท้าน้องตรงนั้นต่ำกว่าถนนเท่าไร */
export const layerOf = (q, dip = 0) => (q.b ? 15 : rowOf(q) === 'back' ? 15 + (depthOf(q) + 30) * 0.01 : PIECES[q.t].flat ? 47 : tall(q, dip) ? 62 + depthOf(q) * 0.01 : 47.5 + depthOf(q) * 0.004);
const LIST = DECOR.map((q, i) => ({ q, i, z: layerOf(q, walkDip(q.x)), r: reach(q), y: GY + depthOf(q) })).sort((a, b) => a.z - b.z || a.i - b.i);
const BACK = LIST.filter((e) => e.z < 20), MIDDLE = LIST.filter((e) => e.z >= 20 && e.z < 60), FRONT = LIST.filter((e) => e.z >= 60);
/** ของตกแต่งในจอ · back = ชั้นหลังร้าน */
export function drawDecor(c, camX, vw, t, back) {
  for (const { q, r, y } of back ? BACK : MIDDLE) {
    if (q.x + r < camX || q.x - r > camX + vw) continue;
    c.save(); c.translate(q.x, y); drawDecorArt(c, PIECES[q.t].art, q, t); c.restore();
  }
}
/** ของตกแต่งหน้าทางเดิน (หลังวาดตัวน้อง) · lit = วาดกรอบหนึ่งแล้วทาม่านกลางคืนทับ (null = กลางวัน) · spark = ดวงไฟของโคม */
export const drawDecorFront = (c, camX, vw, t, lit, spark) => paintFront(c, FRONT, camX, vw, t, lit, spark);
function paintFront(c, list, camX, vw, t, lit, spark) {
  for (const { q, r, y } of list) {
    if (q.x + r < camX || q.x - r > camX + vw) continue;
    const id = PIECES[q.t].art, b = ART[id].box, s = q.s || 1, paint = (g) => { g.save(); g.translate(q.x, y); drawDecorArt(g, id, q, t); g.restore(); };
    if (lit) { lit(c, [q.x - r, y + b[1] * s - 4, r * 2, b[3] * s + 8], paint); for (const [lx, ly, , w] of ART[id].lights || []) spark?.(q.x + (q.f ? -lx : lx) * s, y + ly * s, w); } else paint(c);
  }
}
/** โคมของของตกแต่ง → ระบบไฟกลางคืน (town-daylight.js) */
export const DECOR_LIGHTS = DECOR.flatMap((q) => (ART[PIECES[q.t].art].lights || []).map(([x, y, r, w]) => { const s = q.s || 1, d = depthOf(q); return { x: q.x + (q.f ? -x : x) * s, y: GY + d + y * s, r: r * s, w, ...(d && { floor: GY + d }) }; }));
