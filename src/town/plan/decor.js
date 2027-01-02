// src/town/plan/decor.js
// ─────────────────────────────────────────────────────────────
// ของตกแต่งที่วางได้ทั้งเมืองจากหน้าจัดเมือง (ผู้ใช้ 26 ธ.ค. 2026): ต้นไม้ พุ่มกุหลาบ รั้ว รูปปั้น โคมหลวง ฯลฯ
//   ใช้ภาพชุดเดียวกับที่มีในเมืองแล้ว ไม่กระทบระบบเกม · ชื่อ/ช่วงขนาดอยู่ใน pieces.js (ชนิด d-*)
//   art: box = [ซ้าย บน กว้าง สูง] หน่วยเมือง (0,0 = กลางโคน ระดับพื้น) · draw = ภาพนิ่ง (อบครั้งเดียว) · sway = เอนตามลม
//        live = วาดสด (มีลมของตัวเอง) · lights = โคมที่ติดตอนค่ำ [x, y, รัศมี, แรง]
//        critter = สัตว์ในน้ำที่ขยับเอง (props/critters.js): ว่ายได้เท่าที่ว่างรอบจุดที่วาง ไม่ชนบัว/ท่าเรือข้าง ๆ
//        bob = ลอยน้ำขึ้นลง · rock = โคลงตัว · wave = วงน้ำรอบตัว [x, y, กว้างครึ่ง, สูงครึ่ง]
// ─────────────────────────────────────────────────────────────
import { GY, DECOR, PLACES, BRIDGE, WORLD_W, walkDip } from '../layout.js';
import { PIECES, depthOf, rowOf } from './pieces.js';
import { PROP_ART } from './props/index.js';
import { paintCritter, critterAt, SNOW_DUCK } from './props/critters.js';
import { riverLevel } from '../river/index.js';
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

// ── สัตว์ในน้ำ: ช่วงว่างที่ว่ายได้ [ซ้าย, ขวา] ในหน่วยของตัวมันเอง ──
ART.snow = SNOW_DUCK;
/** ภาพของชิ้นนี้ · ระดับโคน (เป็ดขาวที่ว่ายเล่นเองไม่ใช่ของวาง จึงบอกมาเอง) */
const artOf = (q) => q.wild || PIECES[q.t].art, deepOf = (q) => (q.wild ? q.y : depthOf(q));
const rooms = new Map(), AIRY = new Set(['bubbles', 'ripple', 'reed-low', 'reed-tall', 'cattail', 'bank-grass']);   // ว่ายผ่านฟอง ระลอกน้ำ กับกอหญ้าได้ (สัตว์วาดหน้ากอหญ้า)
/** ของชิ้นนี้ขวางตัวที่ว่ายอยู่ระดับ y ไหม: ใบบัว/หินที่ระดับใกล้กัน · สัตว์ด้วยกันเว้นให้กันเสมอ */
const blocks = (o, y) => { const id = PIECES[o.t].art; return PIECES[o.t].water && (ART[id].critter || (!AIRY.has(id) && Math.abs(depthOf(o) - y) < 14)); };
function roomOf(q) {
  let r = rooms.get(q); if (r) return r;
  const A = ART[artOf(q)], s = q.s || 1, y = depthOf(q), lim = [A.roam * s, A.roam * s], wall = (x0, x1, share = 1) => { const i = (x0 + x1) / 2 > q.x ? 1 : 0; lim[i] = Math.max(6, Math.min(lim[i], ((i ? x0 - q.x : q.x - x1) - A.half * s) * share)); };
  for (const o of DECOR) { const B = ART[PIECES[o.t].art]; if (o !== q && blocks(o, y)) wall(o.x - (B.half * (o.s || 1) || reach(o)), o.x + (B.half * (o.s || 1) || reach(o)), B.critter ? 0.5 : 1); }   // สัตว์ด้วยกันแบ่งช่องว่างคนละครึ่ง
  for (const p of PLACES) if (p.kind === 'pier') wall(p.x, p.x + p.w);
  wall(BRIDGE.x0, BRIDGE.x1);
  r = lim.map((v) => v / s); if (q.f) r.reverse(); rooms.set(q, r); return r;
}
/** ตัวสัตว์อยู่ห่างจากจุดที่วางเท่าไรตอนนี้ (หน่วยเมือง) */
const strayOf = (q, A, t) => (A.critter && !A.fixed ? critterAt(artOf(q), q.x, t, roomOf(q)).x * (q.s || 1) * (q.f ? -1 : 1) : 0);

// ── ว่ายอ้อมหน้ากอหญ้า/ใบบัวที่อยู่ใกล้ตากว่า: เข้าใกล้กอ = ค่อย ๆ เบี่ยงลงมาจนพ้นโคนกอ แล้วกลับเข้าแนวเดิม (ไม่งั้นเห็นเป็ดลอยอยู่กลางกอ) ──
const lanes = new Map();
/** ต้องเบี่ยงเข้าหาตาเท่าไรตอนตัวอยู่ที่ x (หน่วยเมือง) */
function laneOf(q, x) {
  let L = lanes.get(q);
  if (!L) {
    const A = ART[artOf(q)], y = deepOf(q), half = A.half * (q.s || 1);
    L = A.fixed ? [] : DECOR.filter((o) => { const P = PIECES[o.t]; return P.y && !P.flat && !ART[P.art].critter && P.art !== 'bubbles' && P.art !== 'ripple' && depthOf(o) > y && Math.abs(o.x - q.x) < reach(q) + reach(o) + 70; })
      .map((o) => [o.x, half * 0.7 + (ART[PIECES[o.t].art].half || 14) * (o.s || 1), Math.min(107, depthOf(o) + 2) - y]);
    lanes.set(q, L);
  }
  let d = 0; for (const [at, w, k] of L) { const u = Math.max(0, Math.min(1, 1 - (Math.abs(x - at) - w) / 62)); d = Math.max(d, k * u * u * (3 - 2 * u)); }
  return d;
}

/** วาดของตกแต่งหนึ่งชิ้น · c อยู่ที่กลางโคนแล้ว (ยังไม่กลับด้าน/ย่อ) · q = ชิ้นในผัง */
export function drawDecorArt(c, id, q, t) {
  const A = ART[id], s = q.s || 1;
  c.save(); c.scale(q.f ? -s : s, s); c.lineCap = c.lineJoin = 'round';
  if (A.critter) { if (t) c.translate(0, riverLevel(q.x, GY + deepOf(q)) * 0.7); paintCritter(c, id, q.x, t, t ? roomOf(q) : [0, 0]); }
  else if (A.live) A.live(c, q.x, t);
  else {
    if (A.wave) ripples(c, A.wave, q.x, t);
    if (A.bob) { const a = t * 0.035 + q.x * 0.021; c.translate(0, Math.sin(a) * A.bob + riverLevel(q.x, GY + depthOf(q)) * 0.8); if (A.rock) c.rotate(Math.sin(a * 0.8 + 1) * A.rock); }
    if (A.sway) c.transform(1, 0, -A.sway * wind(q.x, t), 1, 0, 0);   // เอนจากโคน โคนอยู่กับที่
    // ขนาดต่างกันหลายชิ้นใช้ภาพแยกกัน ไม่อบทับกันทุกเฟรม
    const k = Math.round(scaleOf(c) * 50) / 50; put(c, bake(`decor:${id}:${k}`, A.box, k, A.draw));
  }
  c.restore();
}
const reach = (q) => { const { box: b, critter, area, roam } = ART[artOf(q)], s = q.s || 1; return (critter ? area[2] / 2 + roam : Math.max(-b[0], b[0] + b[2])) * s + 6; };
/** ของสูงที่วางล้ำมาหน้าทางเดิน (รวมต้นกกในน้ำ) = บังตัวน้องได้ จึงวาดหลังน้อง */
const tall = (q, dip) => { const P = PIECES[q.t], y = depthOf(q) - dip; return !P.flat && y > 6 && -ART[P.art].box[1] * (q.s || 1) > y; };
const alive = (q) => !!ART[artOf(q)].critter;
/** ลำดับชั้นภาพของของตกแต่ง (หน้าจัดเมืองใช้ตัวเดียวกัน): หลังร้าน → แบนบนพื้น → หลังไปหน้า → หน้าตัวน้อง → สัตว์ในน้ำ (หน้าสุดเสมอ กอหญ้าห้ามบัง · ผู้ใช้ 27 ธ.ค. 2026) · dip = เส้นเท้าน้องตรงนั้นต่ำกว่าถนนเท่าไร */
export const layerOf = (q, dip = 0) => (alive(q) ? 64 + depthOf(q) * 0.01 : q.b ? 15 : rowOf(q) === 'back' ? 15 + (depthOf(q) + 30) * 0.01 : PIECES[q.t].flat ? 47 : tall(q, dip) ? 62 + depthOf(q) * 0.01 : 47.5 + depthOf(q) * 0.004);
const ALL = DECOR.map((q, i) => ({ q, i, z: layerOf(q, walkDip(q.x)), r: reach(q), y: GY + depthOf(q) })).sort((a, b) => a.z - b.z || a.i - b.i), LIST = ALL.filter((e) => !alive(e.q));
/** ในแม่น้ำ ใกล้ตากว่าแนวเรือ (เรือลอยที่ราว 84) = วาดหลังเรือ */
const near = (e) => e.z >= 20 && depthOf(e.q) > 90;
const NEAR = LIST.filter(near), BACK = LIST.filter((e) => e.z < 20), MIDDLE = LIST.filter((e) => e.z >= 20 && e.z < 60 && !near(e)), FRONT = LIST.filter((e) => e.z >= 60 && !near(e));
/** ของตกแต่งในจอ · back = ชั้นหลังร้าน */
export function drawDecor(c, camX, vw, t, back) {
  for (const { q, r, y } of back ? BACK : MIDDLE) {
    if (q.x + r < camX || q.x - r > camX + vw) continue;
    c.save(); c.translate(q.x, y); drawDecorArt(c, PIECES[q.t].art, q, t); c.restore();
  }
}
/** ของตกแต่งหน้าทางเดิน (หลังวาดตัวน้อง) · lit = วาดกรอบหนึ่งแล้วทาม่านกลางคืนทับ (null = กลางวัน) · spark = ดวงไฟของโคม */
export const drawDecorFront = (c, camX, vw, t, lit, spark) => paintFront(c, FRONT, camX, vw, t, lit, spark);
export const drawDecorNear = (c, camX, vw, t, lit) => paintFront(c, NEAR, camX, vw, t, lit);
function paintFront(c, list, camX, vw, t, lit, spark) {
  for (const { q, r, y: foot } of list) {
    if (q.x + r < camX || q.x - r > camX + vw) continue;
    const id = artOf(q), A = ART[id], b = A.area || A.box, s = q.s || 1, w = A.area ? (b[2] / 2) * s : r, x = q.x + strayOf(q, A, t), y = foot + (A.critter && t ? laneOf(q, x) : 0), paint = (g) => { g.save(); g.translate(q.x, y); drawDecorArt(g, id, q, t); g.restore(); };
    if (x + w < camX || x - w > camX + vw) continue;   // ว่ายพ้นจอไปแล้ว
    if (lit) { lit(c, [x - w, y + b[1] * s - 4, w * 2, b[3] * s + 8], paint); for (const [lx, ly, , w] of ART[id].lights || []) spark?.(q.x + (q.f ? -lx : lx) * s, y + ly * s, w); } else paint(c);
  }
}
/**
 * เป็ดขาวที่ว่ายเล่นเองทั้งแม่น้ำ: อยู่ในช่วงน้ำที่ว่าง ไม่ลอดท่าเรือ/สะพาน ไม่ทับใบบัวกับสัตว์ตัวอื่น (ว่ายผ่านกอหญ้าได้ วาดหน้ากอหญ้า)
 */
const WHITE = (() => {
  const y = 85, half = SNOW_DUCK.half, least = 70, shut = [[-1e9, 0], [WORLD_W, 1e9], [BRIDGE.x0, BRIDGE.x1], ...PLACES.filter((p) => p.kind === 'pier').map((p) => [p.x, p.x + p.w])];
  for (const o of DECOR) if (blocks(o, y)) {
    const B = ART[PIECES[o.t].art], s = o.s || 1, [l, r] = B.critter ? roomOf(o) : [0, 0], w = B.half * s || reach(o);
    shut.push([o.x - w - (o.f ? r : l) * s, o.x + w + (o.f ? l : r) * s]);
  }
  shut.sort((a, b) => a[0] - b[0]); let gaps = [], end = -1e9; for (const [a, b] of shut) { if (a > end && end > -1e9) gaps.push([end, a]); end = Math.max(end, b); }
  const out = [];
  for (let i = 0; i < 18; i++) {
    const want = (WORLD_W * (i + 0.62 + 0.24 * Math.sin(i * 5.1))) / 18.4, far = 145 + 30 * (i % 3), fit = ([a, b]) => Math.min(b - half - least, Math.max(a + half + least, want));
    const g = gaps.filter(([a, b]) => b - a > 2 * (half + least)).sort((a, b) => Math.abs(fit(a) - want) - Math.abs(fit(b) - want))[0]; if (!g) break;
    const x = fit(g), q = { wild: 'snow', x, y }, l = Math.min(far, x - half - g[0]), r = Math.min(far, g[1] - half - x);
    rooms.set(q, [l, r]); out.push({ q, z: 64 + y * 0.01, r: reach(q), y: GY + y }); gaps = gaps.flatMap((v) => (v === g ? [[g[0], x - l - half], [x + r + half, g[1]]] : [v]));
  }
  return out;
})();
const PETS = ALL.filter((e) => alive(e.q)), ALIVE = PETS.concat(WHITE).sort((a, b) => a.z - b.z);
/** สัตว์ในน้ำทุกตัว วาดท้ายสุดของเมือง: ไม่มีกอหญ้า ใบบัว ราว หรือเรือบังหน้า · white = รวมเป็ดขาวที่ว่ายเล่นเอง (หน้าจัดเมืองไม่ใช้) */
export const drawCritters = (c, camX, vw, t, lit, white = true) => paintFront(c, white ? ALIVE : PETS, camX, vw, t, lit);
/**
 * สัตว์ในน้ำกับคลื่นจริง: touch(x, y, แรง, หยดกระเด็น) ทุกจังหวะที่โดนน้ำในช่วง t−dt..t (กระโดด มุดหัว ตีน้ำ) · คืนตำแหน่งตัวที่กำลังว่าย [[x, y]]
 */
export function stepCritters(dt, t, camX, vw, touch) {
  const swim = [];
  for (const { q, r, y: foot } of ALIVE) {
    if (q.x + r < camX || q.x - r > camX + vw) continue;
    const s = (q.s || 1) * (q.f ? -1 : 1), p = critterAt(artOf(q), q.x, t, roomOf(q)), y = foot + laneOf(q, q.x + p.x * s);
    if (Math.abs(p.v) > 0.05 && !(p.sink > 12) && !p.air) swim.push([q.x + p.x * s, y - 2]);
    for (const [at, x, k, dy = 0] of p.hits) if (at > t - dt && at <= t) touch(q.x + x * s, y + dy, k, k > 3);
  }
  return swim;
}
/** โคมของของตกแต่ง → ระบบไฟกลางคืน (town-daylight.js) */
export const DECOR_LIGHTS = DECOR.flatMap((q) => (ART[PIECES[q.t].art].lights || []).map(([x, y, r, w]) => { const s = q.s || 1, d = depthOf(q); return { x: q.x + (q.f ? -x : x) * s, y: GY + d + y * s, r: r * s, w, ...(d && { floor: GY + d }) }; }));
