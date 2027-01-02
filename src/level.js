// src/level.js
import {
  GROUND_Y, LEVEL, VIEW, SHIELD, POTION, PHYSICS, BODY, SPEED, KIBBLE, SHRIMP, MAGNET, LETTER,
  SPEEDUP, BIGCAN, FALLER, HAZARD, PLAYER_X, CRYSTAL,
  FISH_GAP, FOOD_SPACING, MAP_SPREAD, gravityAt,
} from './config.js';
import { PROP_OBSTACLES, isLowObstacle } from './obstacles.js';

const { spike, bar, crate, fishR, chunkW, ledgeThick } = LEVEL;

// ─────────────────────────────────────────────────────────────
// เส้นทางกระโดด — แกนกลางของการวางด่านทั้งหมด
//
// จำลองทีละเฟรมด้วยฟิสิกส์ชุดเดียวกับ Player.update เป๊ะ ๆ
// ห้ามใช้สูตรพาราโบลาต่อเนื่องแทน เพราะเกมอินทิเกรตแบบ Euler
// (vy += g แล้วค่อย y += vy) ซึ่งให้เส้นโค้งที่เตี้ยกว่าสูตรจริงเล็กน้อย
// ผิดแค่ไม่กี่พิกเซลก็พอให้ปลาลอยเหนือหัวจนเก็บไม่ได้
//
// คำนวณครั้งเดียวตอนโหลดโมดูล เพราะความเร็วคงที่แล้ว ผลลัพธ์จึงไม่มีวันเปลี่ยน
// ─────────────────────────────────────────────────────────────
/** doubleAt = เฟรมที่กดกระโดดครั้งที่สอง (null = กระโดดเดี่ยว) */
function jumpPath(doubleAt = null) {
  const pts = [];
  let y = GROUND_Y;
  let vy = PHYSICS.jumpV, jumps = 1;

  for (let f = 1; f < 300; f++) {
    vy += gravityAt(vy, jumps);
    y += vy;
    if (y >= GROUND_Y) break;              // แตะพื้นแล้ว จบส่วนโค้ง
    // y ของแมวคือ "ตำแหน่งเท้า" ส่วนการเก็บของวัดจากกลางกล่องชน
    pts.push({ dx: f * SPEED.run, y: y - BODY.standH / 2 });
    // ตั้ง vy หลัง push แล้ว เพราะในเกมจริงการกดจะมีผลตั้งแต่เฟรมถัดไป
    if (f === doubleAt) { vy = PHYSICS.doubleJumpV; jumps = 2; }
  }
  return pts;
}

/** เฟรมที่กดกระโดดชั้นสอง — กลางอากาศพอดี กดง่ายและปลายังไม่ทะลุ HUD */
const DOUBLE_AT = 15;

const JUMP = jumpPath();
const JUMP_DBL = jumpPath(DOUBLE_AT);

const span = (path) => path[path.length - 1].dx;
/** dx ณ จุดสูงสุดของส่วนโค้ง — ที่ที่ควรวางสิ่งกีดขวางเพราะแมวลอยพ้นแน่นอน */
const peak = (path) => path.reduce((a, b) => (b.y < a.y ? b : a)).dx;

const JUMP_SPAN = span(JUMP);
const HALF = JUMP_SPAN / 2;
const JUMP_PEAK = peak(JUMP);
/** y ณ จุดสูงสุดของส่วนโค้ง — จุดที่ตัวแมวลอยไปถึงจริง ใช้วางของที่ต้องเก็บได้แน่ ๆ */
const PEAK_Y = JUMP.reduce((a, b) => (b.y < a.y ? b : a)).y;
const DBL_SPAN = span(JUMP_DBL);
const DBL_PEAK = peak(JUMP_DBL);

/**
 * เม็ดอาหารเรียงตามเส้นทางกระโดดจริง
 * x = จุดที่ผู้เล่นต้องกดกระโดด ปลาเม็ดแรกจึงเป็นสัญญาณบอกจังหวะกดในตัว
 * เว้นหัวท้ายไว้เล็กน้อย ไม่งั้นเม็ดริมสุดจะจมอยู่ระดับพื้นจนดูไม่ออกว่าเป็นส่วนโค้ง
 */
function fishAlong(path, x, count) {
  return Array.from({ length: count }, (_, i) => {
    const t = 0.08 + (0.84 * i) / (count - 1);
    const p = path[Math.round(t * (path.length - 1))];
    return { x: x + p.dx, y: p.y, r: fishR, got: false, kind: 'fish' };
  });
}

const fishJump = (x, count) => fishAlong(JUMP, x, count);
/**
 * เม็ดอาหารเรียงตามเส้นทางกระโดด แต่เว้นระยะเท่ากันตาม "ความยาวเส้นโค้ง" แทนตามเฟรม
 * โค้งสองชั้นมีหักมุมตอนกดชั้นสองและขาลงร่วงเร็ว ถ้าแบ่งตามเฟรมเม็ดจะเบียดกันช่วงบน
 * แล้วห่างกันช่วงขาขึ้น/ขาลง แบบนี้ทุกเม็ดยังอยู่บนเส้นทางจริง (เก็บได้เหมือนเดิม) แต่ห่างเท่ากันทุกเม็ด
 */
function fishAlongEven(path, x, count, from = 0.07, to = 0.93) {
  const len = [0];
  for (let i = 1; i < path.length; i++) {
    len.push(len[i - 1] + Math.hypot(path[i].dx - path[i - 1].dx, path[i].y - path[i - 1].y));
  }
  const total = len[len.length - 1];
  return Array.from({ length: count }, (_, k) => {
    const s = total * (from + ((to - from) * k) / Math.max(1, count - 1));
    let i = 1;
    while (i < len.length - 1 && len[i] < s) i++;
    const u = (s - len[i - 1]) / (len[i] - len[i - 1] || 1);
    const a = path[i - 1], b = path[i];
    return { x: x + a.dx + (b.dx - a.dx) * u, y: a.y + (b.y - a.y) * u, r: fishR, got: false, kind: 'fish' };
  });
}

const fishDouble = (x, count) => fishAlongEven(JUMP_DBL, x, count);

/** เส้นหนึ่งเส้นที่ถามจุดด้วย "ระยะตามเส้น" ได้ · out = ขยับตั้งฉากกับเส้น (บวก = ออกข้างนอก/ขึ้นบน) */
function lineOf(pts) {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = len[len.length - 1];
  const at = (s0, out = 0) => {
    const s = Math.max(0, Math.min(total, s0));
    let i = 1;
    while (i < len.length - 1 && len[i] < s) i++;
    const a = pts[i - 1], b = pts[i], d = len[i] - len[i - 1], k = (s - len[i - 1]) / d, tx = (b.x - a.x) / d, ty = (b.y - a.y) / d;
    return { x: a.x + (b.x - a.x) * k + ty * out, y: a.y + (b.y - a.y) * k - tx * out };
  };
  return { at, total };
}
/** ระยะแนวนอนที่ทำให้ปลาบนพื้นห่างจากปลาตัวนี้เท่าช่องไฟพอดี */
const stepOff = (p, gap = FISH_GAP) => Math.sqrt(Math.max(gap ** 2 - (GROUND_Y - BODY.standH / 2 - p.y) ** 2, (gap * 2 / 3) ** 2));

/**
 * ปลาตามทางกระโดดเดี่ยว ห่างกัน gap เท่ากันทุกตัว นับจากกลางโค้งออกไปสองข้าง
 * n มากกว่าที่โค้งรับได้ = เต็มโค้ง (ระยะห่างไม่ลดลง)
 */
const HOP = lineOf([{ x: 0, y: GROUND_Y - BODY.standH / 2 }, ...JUMP.map((p) => ({ x: p.dx, y: p.y }))]);
const arcMax = (gap = FISH_GAP) => Math.floor((HOP.total - 24) / gap) + 1;
const fishArc = (x, n, gap = FISH_GAP) => {
  const c = Math.max(1, Math.min(n, arcMax(gap)));
  return Array.from({ length: c }, (_, i) => { const p = HOP.at(HOP.total / 2 + (i - (c - 1) / 2) * gap); return { x: x + p.x, y: p.y, r: fishR, got: false, kind: 'fish' }; });
};
/** ปลาบนพื้นตัวสุดท้ายก่อนกด / ตัวแรกหลังลง ที่ต่อกับโค้งเต็มพอดีช่องไฟ (นับจากจุดกด) */
const [HOP_IN, HOP_OUT] = (() => { const f = fishArc(0, 9), a = f[0], b = f[f.length - 1]; return [a.x - stepOff(a), b.x + stepOff(b)]; })();
/** จำนวนปลาของแถวที่ยืดไปถึงจุดกด (dist = ระยะจากตัวแรกถึงจุดกด) — แถวห่างเข้าใกล้จุดกดได้อีกนิดให้ต่อกับโค้งพอดี */
const leadCount = (dist, gap) => Math.max(0, Math.floor((dist + (gap >= FISH_GAP ? gap + HOP_IN + 0.5 : 0)) / gap));

/**
 * ลายปลาของกระโดดสองชั้น (หน้าออกแบบด่าน 29 ธ.ค. 2026) — ชิ้นเดียวครบ: แถวก่อนกด + ลายบนฟ้า + แถวตอนลง
 *
 * ทางกระโดดจริงบุ๋มตรงที่กดซ้ำและขาลงชันกว่าขาขึ้น เรียงตามเส้นนั้นตรง ๆ โค้งจึงเบี้ยว
 * ที่นี่ใช้โค้งซ้ายขวาเท่ากันที่แนบทางกระโดดจริงห่างไม่เกิน ~10px แล้ววางลายรอบเส้นนี้ข้างละไม่เกิน 20
 * ระยะเก็บคือ fishR + 22 = 33 กดตรงจังหวะจึงได้ครบทุกตัว
 *   ทุกลายเว้นห่างกันราว FISH_GAP ลายส่วนใหญ่จึงมีจำนวนพอดีแบบเดียว (min = max) มีแค่โค้งสายรุ้งที่เพิ่มลดได้
 *   n = จำนวนบนฟ้า (ความหมายตามลาย) · lead / tail = จำนวนตัวก่อนกด / ตอนลงพื้น
 *   ปลาทุกตัวติด keep: ระยะห่างจัดไว้แล้ว thinFood ห้ามตัด (ตัดแล้วลายแหว่ง) · edge = ตัวที่อยู่บนพื้น
 */
export const SKY_SHAPES = {
  arch:  { name: 'โค้งสายรุ้ง',   n: 7,  min: 5, max: 7 },
  twin:  { name: 'สายรุ้งสองแถว', n: 4,  min: 4, max: 4 },
  pairs: { name: 'ว่ายเป็นคู่',    n: 3,  min: 3, max: 3 },
  trio:  { name: 'พวงสามตัว',    n: 3,  min: 3, max: 3 },
  steps: { name: 'บันไดเมฆ',     n: 2,  min: 2, max: 2 },
};
const SKY_ARC = (() => {
  const cx = (DBL_PEAK + DBL_SPAN / 2) / 2, hw = DBL_SPAN * 0.45;
  const base = GROUND_Y - BODY.standH / 2 - 32, top = Math.min(...JUMP_DBL.map((p) => p.y)) + 6;
  return lineOf(Array.from({ length: 241 }, (_, i) => { const t = i / 120 - 1; return { x: cx + t * hw, y: base - (base - top) * (1 - Math.abs(t) ** 1.8) }; }));
})();

function fishSky(x, shape, n, lead = 0, tail = 0) {
  const S = SKY_SHAPES[shape] || SKY_SHAPES.arch, { at, total } = SKY_ARC, G = FISH_GAP, mid = total / 2;
  const c = Math.max(S.min, Math.min(S.max, Math.round(n || S.n))), sky = [];
  if (shape === 'twin') {              // สองแถวสลับฟันปลา แถวในน้อยกว่าหนึ่งตัว ปลายสองข้างปิดด้วยตัวเดียว
    sky.push(at(0));
    for (let i = 0; i < c * 2 - 1; i++) sky.push(at(mid + (i - c + 1) * 48, i % 2 ? -22 : 22));
    sky.push(at(total));
  } else if (shape === 'pairs') {      // จูงกันไปทีละสองตัว เว้นช่องระหว่างคู่
    for (let i = 0; i < c; i++) { const u = (i * (total - G)) / (c - 1); sky.push(at(u), at(u + G)); }
  } else if (shape === 'trio') {       // พวงละสามตัว: บนหนึ่ง ล่างสอง เอียงตามโค้ง
    for (let i = 0; i < c; i++) { const u = 44 + (i * (total - 88)) / (c - 1); sky.push(at(u - 44, -20), at(u, 20), at(u + 44, -20)); }
  } else if (shape === 'steps') {      // ขั้นละสองตัววางราบ ขึ้นหนึ่งขั้น ยอดสามตัว ลงหนึ่งขั้น
    const flat = (u, k) => { const m = at(u * total); for (let i = 0; i < k; i++) sky.push({ x: m.x + (i - (k - 1) / 2) * G, y: m.y }); };
    flat(0.18, 2); flat(0.5, 3); flat(0.82, 2);
  } else for (let i = 0; i < c; i++) sky.push(at(mid + (i - (c - 1) / 2) * G));
  // แถวบนพื้นต่อจากตัวแรก/ตัวสุดท้ายของลาย: อยู่ก่อนจุดกดและหลังจุดลงเสมอ จะได้วิ่งเก็บครบ
  const run = GROUND_Y - BODY.standH / 2, a = sky[0], b = sky[sky.length - 1];
  const from = Math.min(-6, a.x - stepOff(a)), to = Math.max(DBL_SPAN + 6, b.x + stepOff(b));
  const fish = (p, edge) => ({ x: x + p.x, y: p.y, r: fishR, got: false, kind: 'fish', keep: true, ...(edge ? { edge: true } : {}) });
  return [
    ...Array.from({ length: lead }, (_, i) => fish({ x: from - (lead - 1 - i) * G, y: run }, true)),
    ...sky.map((p) => fish(p)),
    ...Array.from({ length: tail }, (_, i) => fish({ x: to + i * G, y: run }, true)),
  ];
}

/**
 * เปลี่ยนบางเม็ดในท่อนให้เป็นอาหารเม็ดกลม — แก้เฉพาะ kind
 * ตำแหน่งกับรัศมีเก็บไม่ขยับเลย จังหวะกระโดดที่จูนไว้จึงไม่เปลี่ยนตาม
 *
 * cluster  = เกาะกลุ่มตรงยอดส่วนโค้ง ซึ่งเป็นจุดที่เอื้อมถึงยากที่สุด
 *            กดพลาดนิดเดียวก็หลุดทั้งกลุ่ม — คุ้มค่าที่ให้ 2500
 * alternate = สลับกับปลาไปตลอดแนว ได้แน่ ๆ แต่กระจายทีละเม็ด
 */
/** ดัชนีของเม็ดที่อยู่สูงที่สุดในกลุ่ม = ยอดส่วนโค้งกระโดด จุดที่พลาดง่ายที่สุด */
function topIndex(items) {
  // แถวตรงไม่มี "ยอด" ให้เล็ง เอาไว้กลางแถวสวยกว่าไปกองที่เม็ดแรกทุกครั้ง
  if (items.every((it) => Math.abs(it.y - items[0].y) < 1)) {
    return Math.floor(items.length / 2);
  }
  let top = 0;
  items.forEach((it, i) => { if (it.y < items[top].y) top = i; });
  return top;
}

/**
 * วางกุ้งทองหนึ่งตัวที่ยอดส่วนโค้ง — ตัวเดียวต่อท่อนเท่านั้น
 * ถ้าวางหลายตัวจะหมดความรู้สึก "เจอของดี" ซึ่งเป็นเหตุผลเดียวที่ของชิ้นนี้มีอยู่
 *
 * แล้วเอาเม็ดที่อยู่ใกล้เกินไปออก เพราะกุ้งกว้างเกือบสามเท่าของปลา
 * ถ้าปล่อยไว้จะซ้อนทับกันจนดูรกและอ่านไม่ออกว่าอันไหนเป็นอันไหน
 * คืน array ใหม่ ผู้เรียกต้องเอาค่าที่คืนไปใช้ ไม่ใช่ของเดิม
 */
/**
 * เม็ดธรรมดาที่ยังไม่ถูกกำหนดชนิดไว้
 *
 * ── ทำไมต้องมี ──
 * ของหายากมาจากสองทางที่ไม่รู้จักกัน: คนออกแบบตั้งไว้ในแถว (withShrimp/withKibble ตอนสร้างท่อน)
 * กับระบบโรยให้ทั้งท่อนตาม route (step.shrimp / step.kibble ใน spawnChunk)
 * ทางหลังมาทีหลังเสมอ ของเดิมจึงเขียนทับสิ่งที่คนตั้งใจไว้
 * เช่นตั้ง "กุ้งทองทั้งแถว" ไว้ แล้วโดน kibble แบบสลับเม็ดทับจนกลายเป็นกุ้งสลับเม็ดขนม
 *
 * กติกา: สิ่งที่คนตั้งใจใส่ชนะการโรยอัตโนมัติเสมอ ระบบเติมได้เฉพาะเม็ดที่ยังว่างอยู่
 */
const isPlainFish = (it) => !it.kind || it.kind === 'fish';

function makeShrimp(items) {
  if (!items.length) return items;
  // แถวนี้มีกุ้งที่คนวางไว้แล้ว ไม่ต้องเติมอีก (กติกาคือกุ้งทองท่อนละตัว)
  if (items.some((it) => it.kind === 'shrimp')) return items;

  const plain = items.filter(isPlainFish);
  if (!plain.length) return items;
  const gold = plain[topIndex(plain)];
  gold.kind = 'shrimp';
  // ตัดเฉพาะเม็ดธรรมดาที่อยู่ชิดกุ้งเกินไป — ของที่คนตั้งใจใส่ไว้ห้ามหาย
  return items.filter((it) => it === gold || !isPlainFish(it) || Math.abs(it.x - gold.x) >= SHRIMP.minGap);
}

function makeKibble(items, style) {
  if (!items.length) return;
  const set = (it) => { if (it && isPlainFish(it)) it.kind = 'kibble'; };

  if (style === 'all') {
    // ทั้งแถวเป็นเม็ดกลม — ใช้ตอนอยากให้ "แถวอาหารเม็ด" เป็นของชิ้นเอกของท่อนไปเลย
    // ไม่ใช่ของแทรกในแถวปลาแบบสองแบบข้างล่าง
    for (const it of items) set(it);
  } else if (style === 'cluster') {
    const top = topIndex(items);
    const from = Math.max(0, top - 1);
    for (let i = from; i < Math.min(items.length, from + KIBBLE.clusterSize); i++) set(items[i]);
  } else {
    for (let i = 1; i < items.length; i += KIBBLE.alternateEvery) set(items[i]);
  }
}

/**
 * รูปเขียนของ makeShrimp/makeKibble ที่วางกลางนิพจน์ได้เลย
 *
 * route สั่งใส่กุ้ง/เม็ดกลมได้ทีละ "ทั้งท่อน" เท่านั้น (ดู spawnChunk)
 * แต่ท่อนที่เขียนเองมักอยากใส่เฉพาะบางแถว เช่นกุ้งที่ยอดโค้งแถวเดียว
 * ส่วนแถวพื้นยังเป็นปลาตามเดิม สองตัวนี้จึงคืน array เสมอ เขียนซ้อนได้ทันที:
 *   fish: [...fishRun(x, 8, 34), ...withShrimp(fishJump(j1, 11))]
 * (makeKibble แก้ของเดิมในที่ ส่วน makeShrimp คืนชุดใหม่ — ห่อให้ใช้เหมือนกันทั้งคู่)
 */
const withShrimp = (items, style) => {
  // 'all' = กุ้งทองทั้งแถว สำหรับช่วงโบนัส ไม่ตัดเม็ดข้าง ๆ ทิ้งเพราะทุกเม็ดเป็นกุ้งเหมือนกัน
  // (คนวางต้องเว้นระยะเองอย่างน้อย SHRIMP.minGap ไม่งั้นตัวจะซ้อนกัน)
  if (style === 'all') { for (const it of items) it.kind = 'shrimp'; return items; }
  return makeShrimp(items);
};

/**
 * ตั้งชนิดของกินให้แถว — ใช้กับของกินที่ไม่มีระบบโรยอัตโนมัติ (เยลลี่จิ๋ว คริสตัลดาว)
 *   style 'all' = ทุกเม็ดในแถว
 *   style 'top' = เม็ดเดียวที่จุดสูงสุดของแถว (ของหายาก) แล้วตัดเม็ดปลาที่ชิดเกินไปออก
 *                 แบบเดียวกับกุ้งทอง เพราะคริสตัลดาวตัวใหญ่และมีวงโคจรรอบตัว
 * เปลี่ยนเฉพาะเม็ดปลาธรรมดา — ของที่คนตั้งใจใส่ไว้แล้วไม่ถูกทับ (กติกาเดียวกับ makeKibble)
 * คืน array เสมอ วางกลางนิพจน์ได้: fish: [...withTreat(fishJump(j1, 11), 'crystal', 'top')]
 */
const withTreat = (items, kind, style = 'all') => {
  if (style !== 'top') {
    for (const it of items) if (isPlainFish(it)) it.kind = kind;
    return items;
  }
  const plain = items.filter(isPlainFish);
  if (!plain.length) return items;
  const pick = plain[topIndex(plain)];
  pick.kind = kind;
  const gap = kind === 'crystal' ? CRYSTAL.minGap : SHRIMP.minGap;
  return items.filter((it) => it === pick || !isPlainFish(it) || Math.abs(it.x - pick.x) >= gap);
};

/** ยกทั้งแถวขึ้นไปอยู่ชั้นอื่น — dy บวก = สูงขึ้น ใช้กับแถวพื้นที่อยากให้ลอยไปชั้นกระโดด */
const lift = (items, dy) => { for (const it of items) it.y -= dy; return items; };
const withKibble = (items, style) => { makeKibble(items, style); return items; };

/** เม็ดอาหารระดับต่ำ ตรงกับกลางตัวตอนหมอบพอดี เก็บได้เฉพาะตอนลอดคาน */
function fishLow(x, count, gap) {
  return Array.from({ length: count }, (_, i) => ({
    x: x + i * gap,
    y: GROUND_Y - BODY.slideH / 2,
    r: fishR,
    got: false,
    kind: 'fish',
  }));
}

// ─────────────────────────────────────────────────────────────
// แถวยาวแบบวิ่งเก็บ — ไม่ต้องกระโดด ใช้เป็นช่วงพักระหว่างด่านที่ต้องใช้ฝีมือ
//
// RUN_Y คือกลางกล่องชนตอนยืนพอดี วางตรงนี้ = เก็บได้ 100% แค่วิ่งผ่าน
// ระยะเก็บจริงคือ fishR + 22 = 33px ทุกเม็ดจึงต้องอยู่ห่างจาก RUN_Y
// ไม่เกินค่านี้ ไม่งั้นจะมีเม็ดที่ตาเห็นว่าอยู่ในแถวแต่เก็บไม่ได้
// ซึ่งเป็นความรู้สึกที่แย่ที่สุดของเกมแนวนี้
// ─────────────────────────────────────────────────────────────
const RUN_Y = GROUND_Y - BODY.standH / 2;
/** เผื่อขอบไว้จากรัศมีเก็บจริง กันพลาดตอนเฟรมตกหรือ dt กระโดด */
const RUN_REACH = 26;

/** สิ่งกีดขวางของป่ากล้วยลึกลับ วางกลางส่วนโค้งของจุดกด j */
const jungleObs = (j, key) => { const id = 'bananaJungle_Obstacle_' + key; return propObs(j + HALF - PROP_OBSTACLES[id].w / 2, id); };

/** สิ่งกีดขวางของเส้นทางริมแม่น้ำ วางกลางส่วนโค้งของจุดกด j */
const riverObs = (j, key) => { const id = 'bananaRiver_Obstacle_' + key; return propObs(j + HALF - PROP_OBSTACLES[id].w / 2, id); };

/** สิ่งกีดขวางของหุบเขาต้องคำสาป วางใต้จุดสูงสุดของการกระโดดจากจุดกด j (ชิ้นสูง = ยอดของกระโดดสองชั้น) */
const valleyObs = (j, key) => { const id = 'bananaValley_Obstacle_' + key, o = PROP_OBSTACLES[id]; return propObs(j + (o.type === 'doubleJump' ? DBL_PEAK : HALF) - o.w / 2, id); };

// ── แถวปลาของแมพตั้งต้นผจญภัยรายสัปดาห์: ห่างกัน FISH_GAP ทุกตัว (ท่อน 130–192 · จัดระยะจริงที่ airy ข้างล่าง) ──
const airHop = (j) => fishArc(j, 9);
const airSky = (j) => fishSky(j, 'arch', SKY_SHAPES.arch.n);
/** แถวใต้คาน กึ่งกลางที่ c */
const airLow = (c) => fishLow(c - FISH_GAP * 1.5, 4, FISH_GAP);
/** บนเนิน/แท่น จัดกึ่งกลางผิว */
const airOn = (p) => { const n = Math.max(1, Math.floor((p.w - 40) / FISH_GAP) + 1); return fishOn(p, n, (p.w - (n - 1) * FISH_GAP) / 2, FISH_GAP); };
/** แถวพื้น n ตัว (wave = เป็นคลื่น) — ติดป้าย row ไว้ให้ airy เรียงต่อกับของข้าง ๆ */
const airRow = (x, n, wave = false) => { const row = { wave }; return fishRun(x, n, FISH_GAP).map((f) => ({ ...f, row })); };
/** แถวนำทางไปถึง end */
const airTo = (x, end) => airRow(x, Math.max(1, Math.floor((end + HOP_IN - x) / FISH_GAP) + 1));

/** แถวบนผิวพื้นเหยียบ (เนิน/พื้นลอย) — ลอยเหนือผิวเท่าระดับวิ่ง เดินผ่านก็เก็บครบ · from = ระยะจากขอบซ้ายของพื้น */
const fishOn = (p, count, from = 30, gap = 44) => Array.from({ length: count }, (_, i) => {
  const x = p.x + from + i * gap;
  return { x, y: platTop(p, x) - BODY.standH / 2, r: fishR, got: false, kind: 'fish' };
});

/** แถวตรงยาว ๆ ระดับกลางตัว */
function fishRun(x, count, gap = 34) {
  return Array.from({ length: count }, (_, i) => ({
    x: x + i * gap,
    y: RUN_Y,
    r: fishR,
    got: false,
    kind: 'fish',
  }));
}

/**
 * แถวคลื่นเป็นลูกคลื่นเตี้ย ๆ — โค้งขึ้นอย่างเดียว ไม่ลงต่ำกว่า RUN_Y
 * ถ้าให้แกว่งลงด้วย เม็ดล่างจะจมหายไปกับพื้นจนดูเหมือนวางผิด
 */
function fishWave(x, count, gap = 34, humps = 3, amp = RUN_REACH) {
  return Array.from({ length: count }, (_, i) => ({
    x: x + i * gap,
    y: RUN_Y - Math.abs(Math.sin((i / (count - 1)) * Math.PI * humps)) * amp,
    r: fishR,
    got: false,
    kind: 'fish',
  }));
}

/**
 * ช่อเกล็ดหิมะ — เม็ดเก้าเม็ดเรียงเป็นรูปเกล็ดหิมะ วางคร่อม "จุดสูงสุดของส่วนโค้งกระโดด"
 *
 * ── ทำไมต้องผูกกับยอดโค้ง ──
 * กฎของไฟล์นี้คือทุกเม็ดต้องเก็บได้จริง (ระยะเก็บ fishR + 22 = 33px)
 * ลายเกล็ดหิมะแบบกางเต็มจอจะมีเม็ดที่ตาเห็นแต่มือเอื้อมไม่ถึง ซึ่งเป็นความรู้สึกที่แย่ที่สุด
 * จึงจำกัดก้านไว้ไม่เกิน 26px รอบยอดโค้ง = กดกระโดดตรงจังหวะแล้วได้ครบทั้งเก้าเม็ดพอดี
 *
 * @param x   จุดที่ผู้เล่นต้องกดกระโดด (เหมือน fishJump) ช่อจะไปโผล่ที่ยอดโค้งเอง
 * @param arm ความยาวก้าน — ห้ามเกิน RUN_REACH ไม่งั้นเม็ดปลายก้านจะเก็บไม่ได้
 */
function fishFlake(x, arm = 24) {
  const a = Math.min(arm, RUN_REACH);
  const d = a * 0.72;
  const cx = x + JUMP_PEAK;
  const at = (dx, dy) => ({ x: cx + dx, y: PEAK_Y + dy, r: fishR, got: false, kind: 'fish' });
  return [
    at(0, 0),
    at(-a, 0), at(a, 0), at(0, -a), at(0, a),
    at(-d, -d), at(d, -d), at(-d, d), at(d, d),
  ];
}

/**
 * เม็ดอาหารตาม "จุดที่กำหนดเอง" — ใช้กับลายที่วาดเองหรือตัวอักษร
 *
 * ── ทำไมต้องมีตัวนี้ ──
 * ตัวช่วยตัวอื่นในไฟล์นี้เป็นรูปทรงสำเร็จ (แถวตรง ส่วนโค้ง คลื่น เกล็ดหิมะ)
 * ซึ่งพอแล้วสำหรับจังหวะการเล่น แต่ไม่พอสำหรับ "ลาย" เช่นตัวอักษรหรือรูปหัวใจ
 * ถ้าไม่มีตัวนี้ คนจัดด่านต้องวางทีละเม็ดแล้ว export ออกมาเป็นเม็ดดิบเป็นร้อยบรรทัด
 *
 * ── กติกาที่ยังต้องรักษา ──
 * ทุกเม็ดต้องเก็บได้จริง คนวางจึงต้องคุมความสูงเอง (เกิน DBL_PEAK ไปคือเอื้อมไม่ถึง)
 * หน้าออกแบบด่านมีเส้นเพดานกระโดดกับตัวตรวจ "เม็ดที่เก็บไม่ได้" ไว้ให้เช็กอยู่แล้ว
 *
 * @param x   ขอบซ้ายของลาย
 * @param pts [[dx, dy], ...] — dy บวก = สูงขึ้นจากเส้นวิ่ง
 */
function fishDots(x, pts) {
  return pts.map(([dx, dy]) => ({
    x: x + dx,
    y: RUN_Y - dy,
    r: fishR,
    got: false,
    kind: 'fish',
  }));
}

/**
 * ส่วนโค้งกระโดดเฉพาะ "ช่วงบน" — ตัดช่วงที่ยังอยู่ใกล้พื้นออก
 * ใช้เวลาวางซ้อนเหนือแถวล่าง จะได้ไม่ไปทับกันจนดูรก
 * clearance คือระยะที่ต้องสูงกว่าเส้นวิ่งเป็นอย่างน้อย
 */
function fishAbove(path, x, count, clearance) {
  const usable = path.filter((p) => p.y < RUN_Y - clearance);
  return Array.from({ length: count }, (_, i) => {
    const p = usable[Math.round((i / (count - 1)) * (usable.length - 1))];
    return { x: x + p.dx, y: p.y, r: fishR, got: false, kind: 'fish' };
  });
}

/**
 * แถวพื้นตั้งแต่ x ไปจนเกือบถึง endX
 * ใช้เป็น "ทางวิ่ง" นำสายตาเข้าสู่จุดกระโดด — เม็ดสุดท้ายคือสัญญาณว่าให้กดตรงนี้
 * แถมยังกันไม่ให้พื้นด้านล่างส่วนโค้งโล่งจนองค์ประกอบดูเบี้ยว
 */
function fishRunTo(x, endX, gap = 34) {
  return fishRun(x, leadCount(endX - x, gap), gap);
}

/** ชั้นกลาง — กระโดดเดี่ยวถึง */
const arcMid = (x, count) => fishAbove(JUMP, x, count, 48);
/** ชั้นบนสุด — ต้องกระโดดสองชั้นเท่านั้น clearance สูงพอให้แยกจากชั้นกลางชัด */
const arcHigh = (x, count) => fishAbove(JUMP_DBL, x, count, 132);

/**
 * ความกว้างหลุมของด่านอวกาศ — ต้อง "กระโดดเดี่ยวไม่พ้นแน่นอน" แต่ "สองชั้นพ้นสบาย"
 *
 * กวาดค่าดูแล้วเลือก 256 เพราะสองเงื่อนไขนี้ดึงกันคนละทาง:
 *   230 → กระโดดเดี่ยวข้ามได้ 8px ผิดวัตถุประสงค์ของด่านทั้งด่าน
 *   240 → เดี่ยวพลาดแค่ 2px ซึ่งเฉียดจนผู้เล่นรู้สึกว่า "น่าจะรอด" = ไม่แฟร์
 *   256 → เดี่ยวพลาด 18px (เห็นชัดว่าไม่ถึง) หน้าต่างกดสองชั้นยังกว้าง 9.4 เฟรม
 *   280 → หน้าต่างเหลือ 5.8 เฟรม ซึ่งใกล้ค่าที่เคยลองแล้วบันทึกไว้ว่าเล่นไม่สนุก
 */
const GAP_W = 256;

const groundSpike = (x) => ({ x, y: GROUND_Y - spike.h, w: spike.w, h: spike.h, kind: 'spike' });
const lowBar = (x) => ({ x, y: bar.top, w: bar.w, h: bar.h, kind: 'bar' });

/** กล่องลังซ้อน rows ชั้น วางบนพื้น — rows มากขึ้น = ต้องกระโดดแรงขึ้น */
const crateStack = (x, rows = 1) => ({
  x,
  y: GROUND_Y - crate.h * rows,
  w: crate.w,
  h: crate.h * rows,
  rows,
  kind: 'crate',
});

/**
 * สิ่งกีดขวางชุดใหม่ประจำด่าน (ดู src/obstacles.js) — id เช่น 'nightKitchen_Obstacle_Single_01'
 * ขนาดกล่องชนมาจากทะเบียน ห้ามกำหนดเองที่นี่ ชิ้นหมอบได้ low: true (ใช้แทนการเช็ค kind === 'bar')
 */
const propObs = (x, id) => {
  const d = PROP_OBSTACLES[id];
  if (!d) return { x, y: GROUND_Y - spike.h, w: spike.w, h: spike.h, kind: 'spike' };
  return d.type === 'crouch'
    ? { x, y: d.top, w: d.w, h: d.h, kind: 'prop', art: id, low: true }
    : { x, y: GROUND_Y - d.h, w: d.w, h: d.h, kind: 'prop', art: id };
};

// ─────────────────────────────────────────────────────────────
// ชุดเครื่องมือสำหรับหน้าออกแบบด่าน (editor.html)
//
// หน้านั้นต้องวางของด้วย "ตัวเดียวกัน" กับที่ท่อนในไฟล์นี้ใช้ ไม่งั้นสิ่งที่เห็น
// ในเครื่องมือจะไม่ตรงกับของที่ลงเกมจริง จึงปล่อยค่าชุดนี้ออกไปแทนการคัดลอกใหม่
//
// ทุกตัวในนี้ PATTERNS เรียกใช้อยู่แล้วทั้งหมด การปล่อยออกไปจึงไม่ได้
// พาโค้ดเพิ่มเข้าก้อนเกม มีแค่อ็อบเจกต์หนึ่งตัวที่ชี้ไปหาของที่มีอยู่แล้ว
// ─────────────────────────────────────────────────────────────
/**
 * ไอเท็มที่ "ท่อน" วางเองได้ — ทะเบียนเดียวที่ทั้งเกมและโต๊ะออกแบบด่านอ่าน
 *
 * ⚠ กติกาถาวร: เพิ่มไอเท็มชนิดใหม่ในเกมเมื่อไหร่ ต้องเติมที่นี่ด้วย
 *   และเติม ITEM_DEFS ใน src/editor/main.js (ชื่อ ภาพ ผลในการจำลอง)
 *   ไม่งั้นหน้าออกแบบด่านจะวางไอเท็มนั้นไม่ได้ และโค้ดที่ส่งออกจะไม่มีมัน
 *
 * list = ชื่อ array ใน Level ที่ของชิ้นนั้นไปอยู่ / make = รูปร่างตอนเกิด (ต้องตรงกับ spawnXxx เดิม)
 */
export const PICKUPS = {
  nip:    { list: 'nips',    make: (x) => ({ x, y: SPEEDUP.y, r: SPEEDUP.r, got: false }) },
  can:    { list: 'cans',    make: (x) => ({ x, y: BIGCAN.y, r: BIGCAN.r, got: false }) },
  magnet: { list: 'magnets', make: (x) => ({ x, y: MAGNET.y, r: MAGNET.r, got: false }) },
  shield: { list: 'shields', make: (x) => ({ x, y: SHIELD.y, r: SHIELD.r, got: false }) },
  potion: { list: 'potions', make: (x) => ({ x, y: POTION.y, got: false }) },
  letter: { list: 'letters', make: (x, idx) => ({ x, y: LETTER.y, r: LETTER.r, idx, got: false }) },
  // กล่องน้องแมว — ตั้งบนพื้น ไม่ต้องกดเก็บ วิ่งผ่านก็พบน้อง (ดู game.js / cats.js)
  // ท่อนวางไว้ได้ แต่จะโผล่จริงเฉพาะรอบที่ระบบสุ่มให้เจอเท่านั้น (ดู addPickup)
  box: { list: 'boxes', make: (x) => ({ x, y: GROUND_Y, got: false, open: 0 }) },
};

/**
 * ไอเท็มที่เลิกใช้แล้ว (เกมเพลย์ใหม่ ผู้ใช้ตกลง 25 ต.ค. 2026 · GAME_PLAN.md ข้อ 8 — หนีให้ไม่เหมือน Cookie Run)
 * ต้นหญ้าแมว · อาหารกระป๋องตัวโต · แม่เหล็ก · โล่ · ขวดพลัง · ตัวอักษรโบนัส — ไม่วางในด่านอีก
 * ท่อนที่ออกแบบไว้แล้วมีของพวกนี้ = ข้ามไปเฉย ๆ (ไม่ต้องแก้ข้อมูลท่อน) · หน้าออกแบบด่านอ่านชุดนี้แล้วซ่อนเหมือนกัน
 * ผลของไอเท็มเดิมจะกลับมาเป็นสกิลของเกจพุงอิ่มในเฟสถัดไป (ฤทธิ์ออกแบบใหม่)
 */
export const RETIRED_PICKUPS = new Set(['nip', 'can', 'magnet', 'shield', 'potion', 'letter']);


// ─────────────────────────────────────────────────────────────
// พื้นเหยียบได้ — ผิวที่ไม่ใช่เส้นพื้นหลัก
//
// ── ทำไมต้องมี ──
// เดิมทั้งเกมมีผิวให้ยืนอยู่เส้นเดียวคือ GROUND_Y ท่อนหนึ่งจึงพูดได้แค่ว่า
// "ตรงนี้มีพื้น" หรือ "ตรงนี้เป็นหลุม" ความสูงเป็นของสิ่งกีดขวางเท่านั้น
// พอเพิ่มผิวที่สองเข้ามา ท่อนหนึ่งเล่าเรื่องได้อีกแบบ: ขึ้นไปวิ่งชั้นบน
// แล้วเลือกเองว่าจะลงเมื่อไหร่ ซึ่งเป็นจังหวะที่ทำด้วยลังกับหลุมไม่ได้เลย
//
// สองชนิด:
//   hill   เนินที่งอกจากพื้น เดินขึ้นได้เลยไม่ต้องกระโดด ผิวเป็นเส้นโค้งต่อเนื่อง
//   ledge  แท่งลอย ต้องกระโดดขึ้นไปเหยียบ ลอดใต้ได้ ใส่ under เพื่อเจาะหลุมข้างใต้
//
// กติกาเดียวที่ทั้งเกมใช้: ผิวไหนอยู่สูงสุด ณ x นั้น = ผิวที่เท้าจะเจอ
// พื้นปกติก็เป็นผิวหนึ่งในนั้น จึงไม่มีโค้ดสาขาพิเศษว่า "ตอนนี้อยู่บนพื้นลอยหรือเปล่า"
// ─────────────────────────────────────────────────────────────

/**
 * ความยาวทางลาดของเนิน — ยาวอย่างน้อย 2.4 เท่าของความสูง
 * ความชันสูงสุดจึงไม่เกิน ~0.63 px ต่อ px ซึ่งน้อยกว่าแรงโน้มถ่วงหนึ่งเฟรม (0.86)
 * แปลว่าวิ่งลงเนินแล้วเท้าไม่หลุดจากผิว ไม่ต้องพึ่งการดูดติดเลยแม้แต่เฟรมเดียว
 */
export function hillRamp(p) {
  return Math.min(p.w / 2, Math.max(60, p.h * 2.4));
}

/**
 * ผิวบนของพื้นลอย — เขียนได้สองแบบ
 *   lift: 90   ลอยเหนือพื้น 90px (อ่านง่ายกว่าตอนเขียนท่อนด้วยมือ และเป็นแบบที่หน้าออกแบบส่งออก)
 *   top: 230   พิกัด y ตรง ๆ (แบบที่ build() ในหน้าออกแบบใช้ภายใน)
 * รับทั้งคู่จะได้ไม่มีท่อนไหนพังเพราะเขียนคนละแบบ
 */
const ledgeTop = (p) => (p.top !== undefined ? p.top : GROUND_Y - p.lift);

/** y ของผิวชิ้นหนึ่ง ณ x — null ถ้า x ไม่อยู่ในช่วงของชิ้นนั้น */
export function platTop(p, x) {
  if (x < p.x || x > p.x + p.w) return null;
  if (p.kind === 'ledge') return ledgeTop(p);
  const u = x - p.x;
  const ramp = hillRamp(p);
  const t = u < ramp ? u / ramp : u > p.w - ramp ? (p.w - u) / ramp : 1;
  return GROUND_Y - p.h * t * t * (3 - 2 * t);     // smoothstep: ตีนเนินกับยอดเนินไม่มีมุมหัก
}

/** ผิวที่สูงที่สุด ณ x (ไม่นับพื้นปกติ) — null ถ้าไม่มีพื้นเหยียบตรงนั้น */
export function highestTop(plats, x) {
  let best = null;
  for (const p of plats) {
    const t = platTop(p, x);
    if (t !== null && (best === null || t < best)) best = t;
  }
  return best;
}

/** กล่องตันของพื้นลอย ใช้ตอนวาดและตอนวัดว่ามีอะไรมาทับกัน */
export function platBox(p) {
  return p.kind === 'hill'
    ? { x: p.x, y: GROUND_Y - p.h, w: p.w, h: p.h }
    : { x: p.x, y: ledgeTop(p), w: p.w, h: ledgeThick };
}

/** ระยะดูดติดผิวตอนวิ่งลง — หน่วยเป็น px ต่อหนึ่งก้าวอ้างอิง */
const STICK = 10;

/**
 * ผิวที่เท้าจะยืนในเฟรมนี้ — null = ไม่มีอะไรรองรับ ร่วงต่อ
 *
 * พื้นปกติกับพื้นเหยียบใช้กติกาเดียวกัน: "เฟรมก่อนเท้าอยู่เหนือผิว และตอนนี้ถึงผิวแล้ว"
 * พื้นปกติจึงได้ผลเท่าเดิมทุกกรณี ด่านเก่าทั้งหมดเล่นออกมาเหมือนเดิมเป๊ะ
 *
 * สองข้อที่เพิ่มมาเพราะผิวไม่เรียบ:
 *   ผิวของเฟรมก่อน  เทียบกับผิว ณ x เดิม ไม่ใช่ x ใหม่ ไม่งั้นเดินขึ้นเนินจะดูเหมือน
 *                  "มุดใต้ผิว" แล้วไม่ถูกยกขึ้น
 *   ดูดติดขาลง     ตอนยืนอยู่แล้วผิวลาดลง ถ้าไม่ดูดไว้เท้าจะหลุดจากผิวทุกเฟรม
 *                  ตอนลงเนิน กลายเป็นวิ่งลงบันไดแทนที่จะไหลลงเนิน
 *
 * พื้นลอยเป็นแบบทะลุจากข้างล่างได้ — กระโดดลอดขึ้นไปยืนข้างบนได้ ไม่ชนหัว
 * เพราะเงื่อนไข land ต้องมาจาก "อยู่เหนือผิวอยู่แล้ว" เท่านั้น
 */
export function footing(pits, plats, cx, prevX, prevY, y, wasOnGround, pitsSolid = false, step = 1) {
  let best = null;
  // slack = เผื่อให้เฉพาะผิวที่ไม่เรียบ ผิวเอียงทำให้ y ต้นเฟรมกับผิว ณ x เดิม
  // ต่างกันได้เศษเสี้ยวพิกเซลจนพลาดการเหยียบทั้งที่ตาเห็นว่าโดน
  // พื้นปกติใช้ 0 เป๊ะเท่าของเดิม จะได้ไม่มีทางที่แมวซึ่งร่วงอยู่ในหลุมแล้ว
  // เด้งกลับขึ้นมายืนบนขอบหลุมฝั่งตรงข้าม (ดูคอมเมนต์ใน Player.update)
  const tryTop = (now, before, slack) => {
    if (now === null) return;
    const from = before === null ? now : before;
    const land = prevY <= from + slack && y >= now;
    const stick = wasOnGround && y < now && now - y <= STICK * Math.max(1, step);
    if ((land || stick) && (best === null || now < best)) best = now;
  };

  // ติดสปีด/ตัวโต วิ่งข้ามปากหลุมได้ (ดู Game.pitsSolid)
  const overPit = !pitsSolid && pits.some((p) => cx > p.x + 6 && cx < p.x + p.w - 6);
  if (!overPit) tryTop(GROUND_Y, GROUND_Y, 0);
  for (const p of plats) tryTop(footTop(p, cx), footTop(p, prevX), 0.5);
  return best;
}

/**
 * ครึ่งความกว้างฝ่าเท้า — พื้นลอยรับน้องตั้งแต่ปลายเท้าแตะขอบ ไม่ต้องรอจุดกลางตัว
 *
 * เดิมวัดจากจุดกลางตัวจุดเดียว: กระโดดไปถึงพื้นลอยฝั่งตรงข้ามแล้วครึ่งตัวหน้าอยู่บนขอบ
 * (ตาเห็นว่าถึง) แต่จุดกลางยังไม่ถึง น้องร่วงลงไปทั้งตัว — ผู้เล่นรู้สึก "ไปไม่ถึงฝั่ง
 * ทั้งที่ถึงแล้ว" ขาออกก็เหมือนกัน: ยืนอยู่ได้จนเท้าหลังพ้นขอบ ไม่ใช่หล่นตั้งแต่ครึ่งตัว
 * ใช้เฉพาะพื้นลอยแบบแผ่นเรียบ — เนินเป็นผิวโค้ง ถ้าหยิบความสูงจากจุดข้าง ๆ ตัวจะลอยเหนือเนิน
 */
const FOOT = 14;
function footTop(p, x) {
  const t = platTop(p, x);
  if (t !== null || p.kind !== 'ledge') return t;
  return platTop(p, x - FOOT) ?? platTop(p, x + FOOT);
}

/**
 * ลดความแน่นของของกิน — เก็บเม็ดหนึ่งไว้ก็ต่อเมื่อห่างจากทุกเม็ดที่เก็บไว้แล้วอย่างน้อย FOOD_SPACING
 * ไล่จากซ้ายไปขวา (ตามที่ผู้เล่นเจอ) เม็ดแรกของทุกแถวอยู่เสมอ = สัญญาณบอกจุดกดยังอยู่ครบ
 * กุ้งทอง/คริสตัลไม่ถูกตัด และกันระยะให้เม็ดรอบตัวด้วย (ไม่ให้ปลาเบียดของหายาก)
 * คืน array ใหม่ · ใช้ทั้งตอนปูท่อนในเกมและในหน้าออกแบบ (ความแน่นจึงตรงกันสองฝั่ง)
 */
export function thinFood(items) {
  // ไม่แตะ: กุ้งทอง/คริสตัล (ของหายากชิ้นเดี่ยว) และเยลลี่ — เยลลี่ใช้วาดเป็นตัวอักษร/ลาย
  // ตัดเม็ดออกแล้วลายอ่านไม่ออก จึงคงไว้ครบตามที่วาดทุกเม็ด
  // keep = ลายที่จัดระยะไว้แล้ว (fishSky) อยู่ครบทุกตัว ของแถวอื่นที่เบียดเข้ามาหลบให้
  const rare = (it) => it.kind === 'shrimp' || it.kind === 'crystal';
  const fixed = (it) => rare(it) || it.kind === 'jelly' || it.keep;
  const set = items.filter((it) => it.keep && !rare(it));
  const pool = items.filter((it) => !fixed(it)).sort((a, b) => a.x - b.x || a.y - b.y);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const S = FOOD_SPACING;
  const MIN = 30;        // กันแถวต่างระดับที่ผ่านใกล้กันไม่ให้เบียด
  const LINK = 60;       // เม็ดก่อนหน้าในแนวเดียวกัน = เม็ดที่ใกล้ที่สุดข้างหลังในระยะนี้
  // ── สะสมระยะตามแนว ──
  // แต่ละเม็ดรับ "ระยะสะสม" ต่อจากเม็ดก่อนหน้าในแนวเดียวกัน ถึง S เมื่อไหร่ก็เก็บไว้แล้วหักออก S
  // ได้ความห่างเฉลี่ย S ทุกแนวโดยไม่ต้องรู้ว่าเป็นแถวหรือโค้ง: แถว 34px เหลือราว 3 ใน 4
  // ส่วนโค้งกระโดดที่ถี่กว่าเหลือราวครึ่ง · เม็ดแรกของทุกแนวอยู่เสมอ = สัญญาณบอกจุดกด
  const acc = new Map();
  const kept = [];
  pool.forEach((f, idx) => {
    let prev = null, pd = Infinity;
    for (let i = idx - 1; i >= 0 && f.x - pool[i].x <= LINK; i--) {
      const d = dist(f, pool[i]);
      if (d <= LINK && d < pd) { pd = d; prev = pool[i]; }
    }
    let a = prev ? acc.get(prev) + pd : S;
    if (a >= S && !items.some((r) => rare(r) && dist(r, f) < S)
        && !set.some((k) => dist(k, f) < 38)
        && !kept.slice(-12).some((k) => dist(k, f) < MIN)) {
      kept.push(f);
      a -= S;
    }
    acc.set(f, a);
  });
  return [...items.filter(fixed), ...kept];
}

/**
 * ขยายท่อนให้กว้างขึ้น MAP_SPREAD เท่า โดยไม่ยืดของชิ้นไหนเลย — คืนความกว้างใหม่ (แก้ c ในที่)
 *
 * ── วิธีคิด ──
 * 1) หา "ช่วงที่ห้ามแยก": ของแข็ง หลุม พื้นเหยียบ เม็ดที่ลอยเหนือเส้นวิ่ง (ส่วนโค้งกระโดด)
 *    ทางลอยตั้งแต่จุดกดถึงจุดลงสองชั้น ของอันตรายที่ขยับได้ และช่องระหว่างพื้นเหยียบสองแผ่น
 *    ที่ใกล้พอจะกระโดดถึงกัน — ถ้าแทรกที่ว่างกลางช่วงพวกนี้ ส่วนโค้งจะเพี้ยนหรือกระโดดไม่ถึง
 * 2) ที่เหลือคือ "ช่วงว่าง" (วิ่งเฉย ๆ ไม่ต้องทำอะไร) แทรกระยะเพิ่มกลางช่วงว่างแต่ละช่วง
 *    รวมกันเท่ากับ (MAP_SPREAD − 1) × ความกว้างท่อน แบ่งตามความยาวช่วงว่าง
 * 3) ทุกอย่างที่อยู่หลังจุดแทรกเลื่อนไปทั้งก้อน — เม็ดแถวพื้นที่คร่อมจุดแทรกแค่ห่างกันขึ้นหนึ่งช่อง
 *
 * เรียกก่อนลดความแน่นของกินและก่อนโรยของพิเศษ — หน้าออกแบบด่านเรียกตัวเดียวกันกับ c ชุดเดียวกัน
 * จุดแทรกจึงตรงกันทุกพิกเซลทั้งในเกมและในหน้าออกแบบ
 */
export function spreadChunk(c, x0, w) {
  if (c.exact) return w;   // ท่อนที่จัดเองบนความกว้างจริงแล้ว (chunk-doc.js)
  const extra = w * (MAP_SPREAD - 1);
  if (extra <= 0) return w;
  const PAD = 24;
  const occ = [];
  const add = (a, b) => occ.push([a, b]);
  for (const o of c.obs || []) add(o.x - PAD, o.x + (o.w || 0) + PAD);
  for (const p of c.pit || []) add(p.x - PAD, p.x + p.w + PAD);
  const plats = (c.plats || []).slice().sort((a, b) => a.x - b.x);
  for (const p of plats) add(p.x - PAD, p.x + p.w + PAD);
  for (let i = 1; i < plats.length; i++) {
    const a = plats[i - 1], b = plats[i];
    if (b.x - (a.x + a.w) < DBL_SPAN) add(a.x + a.w, b.x);   // กระโดดข้ามถึงกัน = ห้ามถ่าง
  }
  // เม็ดลอยเหนือเส้นวิ่ง (ส่วนโค้ง) และเยลลี่ทุกเม็ด (ใช้วาดเป็นตัวอักษร) — ห้ามแยกกลางลาย
  for (const f of c.fish || []) if (f.y < RUN_Y - 8 || f.kind === 'jelly') add(f.x - 30, f.x + 30);
  for (const j of c.jumps || []) add(j - PAD, j + DBL_SPAN + PAD);
  for (const h of c.hazards || []) add(h.x - 80, h.x + 80);
  for (const f of c.fallers || []) add(f.x - 60, f.x + 60);

  // รวมช่วงที่ซ้อนกัน แล้วหาช่วงว่างภายในท่อน
  occ.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [a, b] of occ) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  // ── จุดที่แทรกได้ ──
  // ช่วงว่าง "ระหว่างกลุ่ม" ในท่อนเสมอ · ช่วงว่างหัวท่อนห้ามแทรก: บางท่อนวางส่วนโค้งกระโดด
  // ยื่นข้ามขอบไปเคลียร์ของชิ้นแรกของท่อนถัดไป (เจอจริงในถ้ำคริสตัล ท่อน 116 → 117)
  // ถ้าแทรกหัวท่อน ของชิ้นแรกจะเลื่อนหนีจุดกดของท่อนก่อนหน้า แล้วชนทั้งที่กดตามเฉลย
  // · ช่วงว่างท้ายท่อนแทรกได้เฉพาะตอนที่ไม่มีของในท่อนยื่นเลยขอบออกไป ด้วยเหตุผลเดียวกัน
  const overhang = merged.length && merged[merged.length - 1][1] > x0 + w;
  const gaps = [];
  for (let i = 1; i < merged.length; i++) {
    const a = merged[i - 1][1], b = merged[i][0];
    if (b - a >= 20 && a >= x0 && b <= x0 + w) gaps.push([a, b]);
  }
  const lastEnd = merged.length ? merged[merged.length - 1][1] : x0;
  if (!overhang && x0 + w - lastEnd >= 20) gaps.push([Math.max(x0, lastEnd), x0 + w]);
  if (!merged.length) gaps.push([x0, x0 + w]);
  const total = gaps.reduce((n, [a, b]) => n + (b - a), 0);
  // ไม่มีจุดที่แทรกได้เลย (ท่อนแน่นทั้งท่อน หรือมีของยื่นข้ามไปท่อนถัดไป) = ไม่ขยายท่อนนี้
  if (total <= 0) return w;
  const cuts = gaps.map(([a, b]) => ({ at: (a + b) / 2, add: (extra * (b - a)) / total }));
  const shift = (x) => { let d = 0; for (const k of cuts) if (x >= k.at) d += k.add; return d; };

  for (const o of c.obs || []) o.x += shift(o.x);
  for (const p of c.pit || []) p.x += shift(p.x);
  for (const p of c.plats || []) p.x += shift(p.x);
  for (const f of c.fish || []) f.x += shift(f.x);
  for (const h of c.hazards || []) h.x += shift(h.x);
  for (const f of c.fallers || []) f.x += shift(f.x);
  for (const p of c.pickups || []) p.x += shift(p.x);
  if (c.jumps) c.jumps = c.jumps.map((j) => j + shift(j));
  return w + extra;
}

/**
 * สายน้ำพุ่ง: จังหวะผูกกับระยะที่น้องเหลือถึงฐาน (ไม่ใช่นาฬิกา) — หยุดเกม ติดสปีด หรือเฟรมตก จังหวะตอนไปถึงก็เท่าเดิม
 * phase 0 = น้ำหยุดพอดีตอนไปถึง · π = กำลังพุ่ง · ใช้ทั้งเกมกับหน้าออกแบบ (คืนตัวเดิมที่แก้ค่าแล้ว)
 */
export function stepGeyser(h, camera) {
  const G = HAZARD.geyser, d = h.x + h.w / 2 - (camera + PLAYER_X + BODY.standW / 2);
  spoutAt(h, (h.t || 0) / (Math.PI * 2) - d / (SPEED.run * G.cycle));
  h.h = G.base + (G.col - G.base) * h.k; h.y = GROUND_Y - h.h;
  return h;
}
/** จังหวะของสายน้ำพุ่ง: u = รอบที่เท่าไหร่ (จำนวนเต็ม = กลางช่วงน้ำหยุด) → o.k แรงน้ำ 0..1 · o.bubble ฟองเตือน 0..1 (มินิเกมแพใช้ด้วย) */
export function spoutAt(o, u) {
  const G = HAZARD.geyser; u -= Math.round(u);
  const a = Math.abs(u), ease = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
  o.k = ease((a - G.warn) / (G.up - G.warn));
  o.bubble = u > 0 ? Math.max(0, Math.min(1, (a - G.calm) / 0.06)) * (1 - o.k) : 0;   // ฟองเตือนเฉพาะก่อนพุ่ง
  return o;
}

export const AUTHOR = {
  JUMP, JUMP_DBL, JUMP_SPAN, HALF, JUMP_PEAK, DBL_SPAN, DBL_PEAK, DOUBLE_AT,
  RUN_Y, RUN_REACH, GAP_W,
  fishAlong, fishJump, fishDouble, fishLow, fishRun, fishWave, fishAbove, fishRunTo,
  fishFlake, fishDots, fishSky, fishArc, arcMax, leadCount, HOP_IN, HOP_OUT, FISH_GAP,
  arcMid, arcHigh, groundSpike, lowBar, crateStack, propObs, isLowObstacle, makeShrimp, makeKibble,
  withShrimp, withKibble, withTreat, lift,
  platTop, highestTop, platBox, footing, ledgeThick,
};

// ─────────────────────────────────────────────────────────────
// หัวใจของ endless runner
// อย่าสุ่มสิ่งกีดขวางทีละชิ้น เพราะจะได้ด่านที่ผ่านไม่ได้
// ให้ออกแบบ "ท่อน" ที่การันตีว่าผ่านได้ แล้วสุ่มเอาท่อนมาต่อกัน
// อยากเพิ่มความหลากหลาย = เขียนฟังก์ชันใหม่ต่อท้าย array นี้ แค่นั้น
// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// ทุกแพตเทิร์นยึดหลักเดียวกัน: หาจุดกด j ก่อน แล้วค่อยวางทุกอย่างอิงจาก j
//   - ปลาเรียงตามส่วนโค้งที่ออกจาก j
//   - สิ่งกีดขวางวางที่จุดสูงสุดของส่วนโค้ง ซึ่งเป็นที่ที่แมวลอยพ้นแน่นอน
// ผลคือ "กดกระโดดตรงปลาเม็ดแรก" = เก็บครบทั้งเส้น + ข้ามพ้นพอดีในทีเดียว
// ผู้เล่นเลยอ่านด่านจากแนวปลาได้เลย ไม่ต้องกะระยะเอง — นี่คือฟีลคุกกี้รัน
//
// jumps = ตำแหน่ง x ที่ตั้งใจให้ผู้เล่นกดกระโดด เกมไม่ได้ใช้ค่านี้ตอนรัน
// แต่เป็นการประกาศ "เฉลย" ของด่านไว้ในโค้ด ให้ playtest เอาไปตรวจได้ว่า
// เล่นตามที่ออกแบบแล้วเก็บครบและรอดจริงไหม
//
// width = ความยาวของท่อน ใส่เมื่อแพตเทิร์นยาวกว่า chunkW ปกติ
// ─────────────────────────────────────────────────────────────
export const PATTERNS = [
  // 0 — ทางเรียบ ส่วนโค้งเปล่า ๆ ให้จับจังหวะกด
  (x) => ({
    obs: [], pit: [],
    fish: [...fishRunTo(x + 40, x + 260), ...fishJump(x + 260, 11)],
    jumps: [x + 260],
  }),

  // 1 — หนามเดี่ยวกลางส่วนโค้ง
  (x) => {
    const j = x + 230;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2)],
      pit: [],
      fish: [...fishRunTo(x + 40, j), ...fishJump(j, 11)],
      jumps: [j],
    };
  },

  // 2 — คานเตี้ย ต้องหมอบลอด ปลาเรียงต่ำใต้คาน
  (x) => ({
    obs: [lowBar(x + 300)],
    pit: [],
    fish: [...fishRunTo(x + 40, x + 260), ...fishLow(x + 308, 8, 32)],
    jumps: [],
  }),

  // 3 — หลุมเดี่ยว ปากหลุมอยู่กลางส่วนโค้ง
  (x) => {
    const j = x + 240;
    return {
      obs: [],
      pit: [{ x: j + HALF - 66, w: 132 }],
      fish: [...fishRunTo(x + 40, j), ...fishJump(j, 11)],
      jumps: [j],
    };
  },

  // 4 — กระโดดข้ามหนาม แล้วต่อด้วยหมอบลอดคาน
  (x) => {
    const j = x + 180;
    const barX = j + JUMP_SPAN + 140;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2), lowBar(barX)],
      pit: [],
      fish: [...fishRunTo(x + 30, j), ...fishJump(j, 10), ...fishLow(barX + 8, 7, 32)],
      jumps: [j],
    };
  },

  // 5 — สองหลุมติด กระโดดสองจังหวะต่อเนื่อง
  (x) => {
    const j1 = x + 170;
    const j2 = j1 + JUMP_SPAN + 100;
    return {
      obs: [],
      pit: [{ x: j1 + HALF - 58, w: 116 }, { x: j2 + HALF - 58, w: 116 }],
      fish: [...fishRunTo(x + 30, j1), ...fishJump(j1, 10), ...fishJump(j2, 10)],
      jumps: [j1, j2],
    };
  },

  // 6 — หนามคู่ชิด กระโดดทีเดียวข้ามทั้งคู่
  (x) => {
    const j = x + 240;
    return {
      obs: [groundSpike(j + HALF - 46), groundSpike(j + HALF + 14)],
      pit: [],
      fish: [...fishRunTo(x + 40, j), ...fishJump(j, 11)],
      jumps: [j],
    };
  },

  // 7 — กล่องซ้อนสามชั้น สูง 156px เกินเพดานกระโดดเดี่ยว (ได้แค่ 134px)
  //     จึงบังคับให้กดกระโดดครั้งที่สองกลางอากาศเท่านั้นถึงจะข้ามได้
  //
  //     เดิมใช้ส่วนโค้งเต็มใบ ซึ่งลากยาวลงไปจรดพื้นทั้งสองข้างจนดูเป็นเส้นเฉียง
  //     ไม่เป็นซุ้มโค้ง แถมพื้นใต้ส่วนโค้งโล่งเปล่า องค์ประกอบเลยดูเบี้ยว
  //     ตอนนี้ตัดหางล่างทิ้ง เหลือเฉพาะซุ้มเหนือกล่อง แล้วเอาแถวพื้นมาเติมแทน
  (x) => {
    const j = x + 300;
    const crateX = j + DBL_PEAK - crate.w / 2;
    const landing = j + DBL_SPAN;
    return {
      obs: [crateStack(crateX, 3)],
      pit: [],
      fish: [
        ...fishRunTo(x + 60, j),               // ทางวิ่งนำเข้าจุดกด
        ...fishAbove(JUMP_DBL, j, 11, 55),     // ซุ้มโค้งเหนือกล่อง
        ...fishRunTo(landing + 20, landing + 250),   // แถวพื้นต่อหลังลงพื้น
      ],
      jumps: [j, j + DOUBLE_AT * SPEED.run],
      width: 300 + DBL_SPAN + 320,
    };
  },

  // 8 — กล่องเรียงสามใบ กระโดด → ลงพื้น → กระโดดใหม่ เป็นจังหวะสม่ำเสมอ
  //     เว้นระยะ JUMP_SPAN + 90 คือลงพื้นแล้วมีเวลาตั้งหลักราว 13 เฟรมก่อนกดครั้งถัดไป
  (x) => {
    const step = JUMP_SPAN + 90;
    const js = [x + 130, x + 130 + step, x + 130 + step * 2];
    return {
      obs: js.map((j) => crateStack(j + HALF - crate.w / 2, 1)),
      pit: [],
      fish: [...fishRunTo(x + 20, js[0]), ...js.flatMap((j) => fishJump(j, 9))],
      jumps: js,
      width: step * 2 + JUMP_SPAN + 250,
    };
  },

  // 9 — แถวตรงยาวมาก ทางโล่งล้วน ๆ ช่วงพักที่ได้คะแนนเป็นกอบเป็นกำ
  //     ยาวกว่า chunkW ปกติ จึงต้องประกาศ width เอง
  (x) => ({
    obs: [],
    pit: [],
    fish: fishRun(x + 150, 32),
    jumps: [],
    width: 150 + 32 * 34 + 130,
  }),

  // 10 — แถวคลื่นสามลูก สวยกว่าแถวตรงแต่ยังเก็บได้ครบโดยไม่ต้องกระโดด
  (x) => ({
    obs: [],
    pit: [],
    fish: fishWave(x + 150, 18),
    jumps: [],
  }),

  // 11 — วิ่งเก็บแถวตรงก่อน แล้วต่อด้วยส่วนโค้งข้ามหนาม
  //      ผสมช่วงพักกับช่วงใช้ฝีมือไว้ในท่อนเดียว
  (x) => {
    const j = x + 470;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2)],
      pit: [],
      fish: [...fishRun(x + 140, 9), ...fishJump(j, 9)],
      jumps: [j],
    };
  },

  // 12 — สองชั้น: แถวยาวชั้นล่าง + ส่วนโค้งชั้นบนสามชุด
  //
  //      ตั้งใจให้ "เก็บไม่หมด" — ตอนลอยขึ้นไปกวาดชั้นบน ตัวจะพ้นระยะเก็บ
  //      ของชั้นล่างพอดี เม็ดที่อยู่ใต้ตัวช่วงนั้นจึงหลุดไปเสมอ
  //      ผู้เล่นต้องเลือกเองว่ารอบนี้จะเอาชั้นไหน ไม่มีทางได้ทั้งคู่
  //
  //      ชั้นบนใช้ arcMid เพื่อบังคับให้ลอยสูงกว่าแถวล่างอย่างน้อย 48px
  //      ถ้าใช้ส่วนโค้งเต็มใบ ปลายโค้งจะลงมาทับแถวล่างจนแยกไม่ออกว่ามีสองชั้น
  (x) => {
    const step = JUMP_SPAN + 70;
    const js = [0, 1, 2, 3].map((i) => x + 210 + step * i);
    return {
      obs: [],
      pit: [],
      fish: [...fishRun(x + 150, 38), ...js.flatMap((j) => arcMid(j, 7))],
      jumps: js,
      partial: true,
      // ไม่กระโดดเลย = กวาดแถวพื้นได้ครบ พิสูจน์ว่าเม็ดที่หลุดตอนลอย
      // ไม่ได้วางไว้ในที่ที่ไปไม่ถึง แค่ต้องเลือกเอาอย่างใดอย่างหนึ่ง
      alt: [[]],
      width: 150 + 38 * 34 + 160,
    };
  },

  // 13 — สามชั้นแบบ "เลือกทางเดียว"
  //
  //      ต่างจากท่อน 12 ตรงที่ชั้นกลางกับชั้นบนอยู่ที่ตำแหน่ง x เดียวกัน
  //      กระโดดเดี่ยว = ได้ชั้นกลาง / กระโดดสองชั้น = ได้ชั้นบน
  //      เป็นไปไม่ได้ที่จะได้ทั้งคู่ในการกระโดดครั้งเดียว บวกกับแถวพื้นที่
  //      หลุดไประหว่างลอย ทำให้ท่อนนี้เก็บได้ราวครึ่งเดียวเท่านั้น
  //
  //      arcHigh ใช้ clearance 132 เพื่อให้ชั้นบนแยกจากชั้นกลางด้วยตาได้ชัด
  //      ไม่งั้นสองชั้นจะกองซ้อนกันจนดูเหมือนกลุ่มเดียว
  //
  //      alt = "เฉลยทางที่สอง" ให้ playtest เอาไปพิสูจน์ว่าชั้นบนก็เก็บได้จริง
  //      ไม่ใช่วางลอยไว้เฉย ๆ ในที่ที่ไปไม่ถึง
  (x) => {
    const js = [0, 1, 2].map((i) => x + 230 + (DBL_SPAN + 120) * i);
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRun(x + 150, 40),
        ...js.flatMap((j) => arcMid(j, 7)),
        ...js.flatMap((j) => arcHigh(j, 8)),
      ],
      jumps: js,
      // สามวิธีเล่นที่เป็นไปได้ รวมกันแล้วต้องครอบคลุมทุกเม็ดในท่อน
      //   [] = ไม่กระโดด กวาดแถวพื้น | js = กระโดดเดี่ยว เอาชั้นกลาง
      //   js×2 = กระโดดสองชั้น เอาชั้นบน
      alt: [[], js.flatMap((j) => [j, j + DOUBLE_AT * SPEED.run])],
      partial: true,
      width: 150 + 40 * 34 + 170,
    };
  },
  // 14 — หนามสามตัวเรียงจังหวะเท่ากัน
  //      เหมือนท่อน 8 แต่เป็นหนามซึ่งเตี้ยกว่ากล่อง กระโดดเดี่ยวพอ
  //      เว้น JUMP_SPAN + 80 คือลงพื้นแล้วมีเวลาตั้งหลักราว 12 เฟรม
  (x) => {
    const step = JUMP_SPAN + 80;
    const js = [0, 1, 2].map((i) => x + 140 + step * i);
    return {
      obs: js.map((j) => groundSpike(j + HALF - spike.w / 2)),
      pit: [],
      fish: [...fishRunTo(x + 20, js[0]), ...js.flatMap((j) => fishJump(j, 9))],
      jumps: js,
      width: step * 2 + JUMP_SPAN + 380,
    };
  },

  // 15 — คานสองอันเรียงติด ต้องหมอบค้างยาวลอดทีเดียวทั้งคู่
  //      ช่องว่างระหว่างคาน 90px = 13 เฟรม สั้นเกินกว่าจะลุกแล้วหมอบใหม่ทัน
  //      ท่อนนี้จึงสอนว่าปุ่มหมอบเอาไว้ "กดค้าง" ไม่ใช่กดเป็นจังหวะ
  (x) => {
    const b1 = x + 250;
    const b2 = b1 + bar.w + 90;
    return {
      obs: [lowBar(b1), lowBar(b2)],
      pit: [],
      fish: [
        ...fishRunTo(x + 40, x + 220),
        ...fishLow(b1 + 8, 6, 32),
        ...fishLow(b2 + 8, 6, 32),
      ],
      jumps: [],
      width: (b2 - x) + bar.w + 240,
    };
  },

  // 16 — หนามแล้วต่อด้วยหลุมทันที กระโดดสองจังหวะคนละแบบ
  //      จังหวะแรกข้ามของสูง จังหวะสองข้ามของกว้าง ระยะกดไม่เท่ากัน
  (x) => {
    const j1 = x + 180;
    const j2 = j1 + JUMP_SPAN + 110;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [{ x: j2 + HALF - 60, w: 120 }],
      fish: [...fishRunTo(x + 30, j1), ...fishJump(j1, 10), ...fishJump(j2, 10)],
      jumps: [j1, j2],
      width: (j2 - x) + JUMP_SPAN + 260,
    };
  },

  // 17 — กล่องซ้อนสองชั้นแล้วคาน กระโดดข้ามแล้วรีบหมอบ
  //      สองชั้นสูง 88px ยังต่ำกว่าเพดานกระโดดเดี่ยว (134px) จึงไม่ต้องกระโดดสองชั้น
  (x) => {
    const j = x + 200;
    const barX = j + JUMP_SPAN + 150;
    return {
      obs: [crateStack(j + HALF - crate.w / 2, 2), lowBar(barX)],
      pit: [],
      fish: [...fishRunTo(x + 30, j), ...fishJump(j, 10), ...fishLow(barX + 8, 7, 32)],
      jumps: [j],
      width: (barX - x) + bar.w + 260,
    };
  },

  // 18 — คานแล้วหนาม สลับจากหมอบเป็นกระโดด
  //      ตรงข้ามกับท่อน 4 ที่กระโดดก่อนแล้วค่อยหมอบ
  //      ช่วงพักระหว่างสองท่า 120px = 18 เฟรม พอให้ลุกแล้วกดกระโดดทัน
  (x) => {
    const barX = x + 220;
    const j = barX + bar.w + 120;
    return {
      obs: [lowBar(barX), groundSpike(j + HALF - spike.w / 2)],
      pit: [],
      fish: [...fishLow(barX + 8, 7, 32), ...fishJump(j, 10)],
      jumps: [j],
      width: (j - x) + JUMP_SPAN + 260,
    };
  },

  // ── 19-22 · ชุดถ้ำคริสตัล: อุโมงค์เพดานต่ำ ──────────────────
  //
  // กริยาหลักของถ้ำคือ "หมอบค้าง" ไม่ใช่ "หมอบทีละครั้ง" แบบท่อน 2
  // ทำได้ด้วยการวางคานติดกันเป็นแนวยาว ช่องใต้คานสูงเท่ากันทุกใบ
  // (bar.top 225 + h 54 = 279 / GROUND_Y 320 = ช่อง 41px) กล่องชนจึงไม่เปลี่ยนเลย
  // สิ่งที่เปลี่ยนคือ "ต้องกดค้างนานแค่ไหน" ซึ่งเป็นอินพุตคนละแบบกับแมพอื่น
  //
  // ผู้เล่นลุกกลางอุโมงค์ไม่ได้ ต้องหมอบยาวจนพ้น จึงต้องโรยปลาไว้ใต้คานตลอดแนว
  // ให้เห็นว่า "ยังไม่จบ อย่าเพิ่งลุก"

  // 19 — อุโมงค์สั้น สองใบติด (~340px ≈ 50 เฟรม) ใช้สอนก่อนเจอของยาว
  (x) => {
    const a = x + 240;
    return {
      obs: [lowBar(a), lowBar(a + bar.w)],
      pit: [],
      fish: [...fishRunTo(x + 40, a), ...fishLow(a + 10, 10, 32)],
      jumps: [],
      width: (a - x) + bar.w * 2 + 240,
    };
  },

  // 20 — อุโมงค์ยาว สามใบติด (~510px ≈ 75 เฟรม) หมอบค้างจริงจัง
  (x) => {
    const a = x + 220;
    return {
      obs: [lowBar(a), lowBar(a + bar.w), lowBar(a + bar.w * 2)],
      pit: [],
      fish: [...fishRunTo(x + 40, a), ...fishLow(a + 10, 15, 32)],
      jumps: [],
      width: (a - x) + bar.w * 3 + 260,
    };
  },

  // 21 — อุโมงค์คั่นช่องหายใจ: สองใบ → เว้น 150px → สองใบ
  //      ช่องกลางกว้างพอให้ลุกหายใจหนึ่งจังหวะ แต่ไม่พอให้กระโดด
  //      เป็นท่อนที่หลอกให้ลุกแล้วต้องรีบหมอบใหม่
  (x) => {
    const a = x + 210;
    const b = a + bar.w * 2 + 150;
    return {
      obs: [lowBar(a), lowBar(a + bar.w), lowBar(b), lowBar(b + bar.w)],
      pit: [],
      fish: [
        ...fishRunTo(x + 40, a),
        ...fishLow(a + 10, 10, 32),
        ...fishLow(b + 10, 10, 32),
      ],
      jumps: [],
      width: (b - x) + bar.w * 2 + 240,
    };
  },

  // 22 — หนามก่อนปากอุโมงค์ ต้องกระโดดข้ามแล้วลงมาหมอบทันที
  //      ระยะจากจุดลงถึงปากอุโมงค์ = 110px ≈ 16 เฟรม พอให้เปลี่ยนท่าทัน
  (x) => {
    const j = x + 190;
    const a = j + JUMP_SPAN + 110;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2), lowBar(a), lowBar(a + bar.w)],
      pit: [],
      fish: [...fishRunTo(x + 30, j), ...fishJump(j, 10), ...fishLow(a + 10, 10, 32)],
      jumps: [j],
      width: (a - x) + bar.w * 2 + 240,
    };
  },

  // ── 23-25 · ชุดห้วงอวกาศ: ช่องว่างที่กระโดดชั้นเดียวไม่พอ ──────
  //
  // กริยาหลักของอวกาศคือ "บริหารเวลาลอย" — ทุกหลุมกว้างเกินกระโดดเดี่ยว
  // ผู้เล่นจึงต้องกดสองครั้งทุกครั้ง และครั้งที่สองต้องกดให้ตรงจังหวะด้วย
  //
  // ── ตัวเลขที่ใช้ตัดสินความกว้าง ──
  //   กระโดดเดี่ยว  ข้ามได้ 238px
  //   กระโดดสองชั้น ข้ามได้ 320px
  // เลือก 240 เพราะเกินกระโดดเดี่ยวแน่นอน (ต่อให้กดตรงเป๊ะก็ไม่ถึง)
  // แต่ยังเหลือระยะเผื่อหัวท้ายข้างละ 40px สำหรับกระโดดสองชั้น
  // กว้างกว่านี้ระยะเผื่อจะหายจนต้องกดเป๊ะทั้งสองจังหวะ ซึ่งไม่สนุก
  //
  // ปลาเรียงตามเส้นโค้งกระโดดสองชั้น (fishDouble) เม็ดที่ลอยสูงกว่าแนวปกติ
  // คือสัญญาณบอกในตัวว่า "หลุมนี้ต้องกดสองที" ไม่ต้องมีป้ายบอก

  // 23 — หลุมกว้างเดี่ยว ท่อนสอนของอวกาศ
  (x) => {
    const j = x + 230;
    return {
      obs: [],
      pit: [{ x: j + (DBL_SPAN - GAP_W) / 2, w: GAP_W }],
      fish: [...fishRunTo(x + 40, j), ...fishDouble(j, 12)],
      // GAP_W กว้างเกินกระโดดเดี่ยวโดยตั้งใจ เฉลยจึงต้องเป็นการกดสองครั้ง
      jumps: [j, j + DOUBLE_AT * SPEED.run],
      width: (j - x) + DBL_SPAN + 260,
    };
  },

  // 24 — หลุมกว้างสองหลุมติด ต้องกดสองชั้นสองรอบต่อเนื่อง
  //      เว้นพื้นระหว่างหลุม 150px ≈ 22 เฟรม พอให้ตั้งหลักกดรอบใหม่
  (x) => {
    const j1 = x + 190;
    const j2 = j1 + DBL_SPAN + 150;
    return {
      obs: [],
      pit: [
        { x: j1 + (DBL_SPAN - GAP_W) / 2, w: GAP_W },
        { x: j2 + (DBL_SPAN - GAP_W) / 2, w: GAP_W },
      ],
      fish: [...fishRunTo(x + 30, j1), ...fishDouble(j1, 11), ...fishDouble(j2, 11)],
      jumps: [j1, j1 + DOUBLE_AT * SPEED.run, j2, j2 + DOUBLE_AT * SPEED.run],
      width: (j2 - x) + DBL_SPAN + 260,
    };
  },

  // 25 — หลุมกว้างแล้วต่อด้วยคานเตี้ยทันที ลงจากอากาศแล้วต้องหมอบเลย
  //      ระยะจากขอบหลุมถึงคาน 150px ≈ 22 เฟรม พอให้เปลี่ยนท่าทัน
  (x) => {
    const j = x + 200;
    const barX = j + DBL_SPAN + 150;
    return {
      obs: [lowBar(barX)],
      pit: [{ x: j + (DBL_SPAN - GAP_W) / 2, w: GAP_W }],
      fish: [...fishRunTo(x + 30, j), ...fishDouble(j, 11), ...fishLow(barX + 8, 7, 32)],
      jumps: [j, j + DOUBLE_AT * SPEED.run],
      width: (barX - x) + bar.w + 240,
    };
  },

  // ── 26-28 · ชุดทุ่งหิมะ: สลับท่าเร็ว ───────────────────────────
  //
  // กริยาหลักของหิมะคือ "สลับกระโดด↔หมอบถี่ ๆ" ต่างจากถ้ำที่หมอบค้างยาว
  // และต่างจากอวกาศที่กระโดดอย่างเดียว — เป็นแมพที่นิ้วต้องขยับมากที่สุด
  //
  // ระยะระหว่างของแต่ละชิ้นใช้ 130px ≈ 19 เฟรม ซึ่งอยู่ในช่วงที่โค้ดเดิม
  // พิสูจน์แล้วว่าเปลี่ยนท่าทัน (ท่อน 4 ใช้ 140 / ท่อน 18 ใช้ 120)
  // สั้นกว่านี้จะกลายเป็นบังคับให้กดถูกตั้งแต่ครั้งแรกโดยไม่มีเวลาแก้ตัว

  // 26 — กระโดด → หมอบ → กระโดด
  (x) => {
    const j1 = x + 170;
    const barX = j1 + JUMP_SPAN + 130;
    const j2 = barX + bar.w + 130;
    return {
      obs: [
        groundSpike(j1 + HALF - spike.w / 2),
        lowBar(barX),
        groundSpike(j2 + HALF - spike.w / 2),
      ],
      pit: [],
      fish: [
        ...fishRunTo(x + 30, j1), ...fishJump(j1, 9),
        ...fishLow(barX + 8, 6, 32), ...fishJump(j2, 9),
      ],
      jumps: [j1, j2],
      width: (j2 - x) + JUMP_SPAN + 240,
    };
  },

  // 27 — หมอบ → กระโดด → หมอบ (สลับขั้วจากท่อน 26)
  (x) => {
    const b1 = x + 230;
    const j = b1 + bar.w + 130;
    const b2 = j + JUMP_SPAN + 130;
    return {
      obs: [lowBar(b1), groundSpike(j + HALF - spike.w / 2), lowBar(b2)],
      pit: [],
      fish: [
        ...fishRunTo(x + 30, b1), ...fishLow(b1 + 8, 6, 32),
        ...fishJump(j, 9), ...fishLow(b2 + 8, 6, 32),
      ],
      jumps: [j],
      width: (b2 - x) + bar.w + 240,
    };
  },

  // 28 — สลับสี่จังหวะรวด ท่อนที่หนักที่สุดของหิมะ
  (x) => {
    const j1 = x + 160;
    const b1 = j1 + JUMP_SPAN + 130;
    const j2 = b1 + bar.w + 130;
    const b2 = j2 + JUMP_SPAN + 130;
    return {
      obs: [
        groundSpike(j1 + HALF - spike.w / 2),
        lowBar(b1),
        groundSpike(j2 + HALF - spike.w / 2),
        lowBar(b2),
      ],
      pit: [],
      fish: [
        ...fishRunTo(x + 24, j1), ...fishJump(j1, 8),
        ...fishLow(b1 + 8, 6, 32), ...fishJump(j2, 8),
        ...fishLow(b2 + 8, 6, 32),
      ],
      jumps: [j1, j2],
      width: (b2 - x) + bar.w + 240,
    };
  },

  // 29 — ทางเกล็ดหิมะ: ไม่มีของขวางเลย แต่ต้องกดให้ตรงจังหวะถึงจะได้ช่อครบ
  // ท่อนพักของทุ่งหิมะ — แทนที่จะให้แถวยาวเฉย ๆ ให้รางวัลคนที่กดตรงยอดโค้งพอดี
  (x) => {
    const j1 = x + 200;
    const j2 = j1 + JUMP_SPAN + 200;
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRunTo(x + 30, j1), ...fishJump(j1, 9), ...fishFlake(j1),
        ...fishWave(j1 + JUMP_SPAN + 30, 5, 34, 1),
        ...fishJump(j2, 9), ...fishFlake(j2),
      ],
      jumps: [j1, j2],
      width: (j2 - x) + JUMP_SPAN + 240,
    };
  },

  // 30 — แท่งน้ำแข็งสามแท่ง ระยะบีบเข้าเรื่อย ๆ
  // ต่างจากท่อนหนามหลายอันของแมพอื่นตรงที่ระยะ "ไม่เท่ากัน" — จังหวะที่เพิ่งกดไปใช้ซ้ำไม่ได้
  // เป็นกริยาที่เข้ากับทุ่งหิมะ (ลื่นไถล กะระยะยาก) โดยไม่ต้องแตะฟิสิกส์จริงของเกม
  (x) => {
    const j1 = x + 170;
    const j2 = j1 + JUMP_SPAN + 150;
    // 126 คือช่องที่แคบที่สุดในเกม (ท่อนอื่นใช้ 130-150) แคบกว่านี้แล้วจังหวะที่สามกลายเป็นวัดดวง
    const j3 = j2 + JUMP_SPAN + 126;
    const js = [j1, j2, j3];
    return {
      obs: js.map((j) => groundSpike(j + HALF - spike.w / 2)),
      pit: [],
      fish: [...fishRunTo(x + 30, j1), ...js.flatMap((j) => fishJump(j, 8))],
      jumps: js,
      width: (j3 - x) + JUMP_SPAN + 240,
    };
  },

  // ─────────────────────────────────────────────────────────────
  // ท่อน 31-50 — ด่าน "ครัวกลางคืน" ที่จัดเองทั้งด่าน
  // ทำจากหน้าออกแบบด่าน (editor.html โหมดทั้งด่าน) แล้วส่งออกมาเป็นโค้ดชุดนี้
  // route ของฉากอ้างเลขพวกนี้ตามลำดับ — ห้ามสลับหรือแทรกกลาง
  // ─────────────────────────────────────────────────────────────

  // 31 — ครัวกลางคืน · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [...fishRun(x + 619, 8, 35), ...lift(fishDots(x + 278, [[0,130],[130,130],[182,130],[208,130],[234,130],[260,130],[0,104],[26,104],[104,104],[130,104],[260,104],[0,78],[78,78],[130,78],[234,78],[0,52],[130,52],[208,52],[0,26],[130,26],[182,26],[0,0],[130,0],[182,0],[208,0],[234,0],[260,0],[52,78]]), 5)],
    jumps: [],
    partial: true,
    width: 2280,
  }),
  // 32 — ครัวกลางคืน · ท่อน 2
  (x) => {
    const j1 = x + 115;
    const j2 = x + 554;
    const j3 = x + 1099;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withKibble(arcMid(j1, 8), 'all'),
        ...withKibble(arcMid(j2, 8), 'all'),
        ...withKibble(arcMid(j3, 3), 'cluster'),
        ...fishRun(x + 1325, 6, 35),
        ...fishRun(x + 339, 7, 35),
        ...fishRun(x + 778, 10, 35),
        ...withKibble(lift(fishRun(x + 131, 1, 34), 27), 'all'),
        ...withKibble(lift(fishRun(x + 316, 1, 34), 21), 'all'),
        ...withKibble(lift(fishRun(x + 573, 1, 34), 29), 'all'),
        ...withKibble(lift(fishRun(x + 752, 1, 34), 21), 'all'),
        ...withKibble(lift(fishRun(x + 1114, 1, 34), 21), 'all'),
        ...withKibble(lift(fishRun(x + 1300, 1, 34), 21), 'all'),
        ...withShrimp(lift(fishRun(x + 1161, 1, 34), 86)),
        ...withShrimp(lift(fishRun(x + 1256, 1, 34), 88)),
      ],
      jumps: [j1, j2, j3],
      partial: true,
      width: 1500,
    };
  },
  // 33 — ครัวกลางคืน · ท่อน 3
  (x) => {
    const j1 = x + 198;
    return {
      obs: [groundSpike(x + 259), groundSpike(x + 311)],
      pit: [],
      fish: [
        ...fishRun(x + 40, 5, 34),
        ...fishJump(j1, 11),
        ...fishRun(x + 433, 2, 35),
      ],
      jumps: [j1],
      // เนินท้ายท่อน เดินขึ้นได้เลย เป็นตัวสอนว่าพื้นในด่านนี้มีหลายชั้น
      // ก่อนจะเจอพื้นลอยจริง ๆ ในท่อนถัดไป
      plats: [{ kind: 'hill', x: x + 462, w: 320, h: 70 }],
    };
  },
  // 34 — ครัวกลางคืน · ท่อน 4
  // j1 อยู่หลังจุดเริ่มท่อน (x-155) เพราะต้องกดตั้งแต่ปลายท่อน 3 ถึงจะขึ้นพื้นลอยทัน
  (x) => {
    const j1 = x + -155;
    const j2 = x + 309;
    return {
      obs: [crateStack(x + 563, 3), crateStack(x + 507, 1), crateStack(x + 620, 2), groundSpike(j2 + DBL_SPAN - spike.w / 2), crateStack(x + 679, 3)],
      pit: [{ x: x + 15 + 24, w: 263 - 48 }],
      plats: [{ kind: 'ledge', x: x + 15, w: 263, lift: 90 }],
      fish: [...withKibble(lift(fishRun(x + 33, 7, 38), 105), 'alternate')],
      jumps: [j1, j2],
      pickups: [{ kind: 'nip', x: x + 435 }],
    };
  },
  // 35 — ครัวกลางคืน · ท่อน 5
  (x) => {
    const j1 = x + 651;
    return {
      obs: [crateStack(x + -20, 1), groundSpike(x + 5), groundSpike(x + 5 + 44), crateStack(x + 98, 2), crateStack(x + 153, 1), crateStack(x + 271, 1), groundSpike(x + 220), crateStack(x + 331, 3), groundSpike(x + 324), crateStack(x + 385, 2), crateStack(x + 440, 2), crateStack(x + 506, 1), groundSpike(x + 472), groundSpike(x + 472 + 44), crateStack(x + 555, 3), crateStack(x + 605, 1)],
      pit: [],
      fish: [],
      jumps: [j1],
      pickups: [{ kind: 'magnet', x: x + 733 }],
    };
  },
  // 36 — ครัวกลางคืน · ท่อน 6
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishRun(x + 117, 28, 56), 212), 'alternate'),
      ...withShrimp(lift(fishRun(x + 124, 28, 56), 152), 'all'),
      ...withKibble(fishRun(x + 120, 28, 56), 'cluster'),
      ...withShrimp(lift(fishRun(x + 121, 28, 56), 53), 'all'),
      ...withKibble(lift(fishRun(x + 124, 28, 56), 105), 'alternate'),
    ],
    jumps: [],
    pickups: [{ kind: 'letter', x: x + 62 }],
  }),
  // 37 — ครัวกลางคืน · ท่อน 7 (ทางโล่งล้วน ไว้หายใจ)
  () => ({
    obs: [],
    pit: [],
    fish: [],
    jumps: [],
  }),
  // 38 — ครัวกลางคืน · ท่อน 8
  (x) => ({
    obs: [],
    pit: [],
    fish: [...withKibble(lift(fishDots(x + 208, [[0,130],[130,130],[156,130],[182,130],[260,130],[364,130],[416,130],[442,130],[468,130],[494,130],[0,104],[104,104],[208,104],[260,104],[416,104],[0,78],[104,78],[208,78],[260,78],[416,78],[0,52],[104,52],[208,52],[416,52],[0,26],[104,26],[208,26],[416,26],[0,0],[26,0],[52,0],[156,0],[182,0],[416,0],[442,0],[468,0],[494,0],[364,104],[364,78],[364,52],[338,26],[312,0],[260,52],[286,26],[78,0],[130,0],[442,52],[468,52],[494,52]]), 37), 'alternate')],
    jumps: [],
  }),
  // 39 — ครัวกลางคืน · ท่อน 9
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(fishFlake(x + 133), 'all'),
      ...withKibble(fishFlake(x + 445), 'all'),
      ...fishRun(x + 271, 8, 34),
      ...withShrimp(lift(fishRun(x + 392, 1, 34), 64)),
      ...withKibble(lift(fishRun(x + 499, 6, 34), 43), 'cluster'),
      ...withKibble(lift(fishRun(x + 114, 6, 34), 37), 'cluster'),
    ],
    jumps: [],
  }),
  // 40 — ครัวกลางคืน · ท่อน 10
  (x) => {
    const j1 = x + 269;
    const j2 = x + 500;
    const j3 = j1 + DBL_SPAN;
    return {
      obs: [crateStack(j1 + HALF - crate.w / 2, 1), crateStack(j3 + HALF - crate.w / 2, 2)],
      pit: [],
      fish: [
        ...fishRun(x + 31, 8, 34),
        ...fishJump(j1, 9),
        ...fishRun(x + 489, 3, 34),
        ...withKibble(fishJump(j3, 9), 'cluster'),
      ],
      jumps: [j1, j2, j3],
    };
  },
  // 41 — ครัวกลางคืน · ท่อน 11
  (x) => ({
    obs: [lowBar(x + 161), lowBar(x + 481)],
    pit: [],
    fish: [
      ...fishRun(x + 30, 22, 34),
      ...withShrimp(lift(fishRun(x + 411, 1, 56), 38), 'all'),
      ...withShrimp(lift(fishRun(x + 710, 1, 56), 38), 'all'),
    ],
    jumps: [],
  }),
  // 42 — ครัวกลางคืน · ท่อน 12
  (x) => {
    const j1 = x + 202;
    return {
      obs: [lowBar(x + 505)],
      pit: [],
      fish: [...fishRun(x + 22, 6, 34), ...fishRun(x + 348, 15, 34)],
      jumps: [j1],
      pickups: [{ kind: 'can', x: x + 272 }],
    };
  },
  // 43 — ครัวกลางคืน · ท่อน 13
  // พื้นลอยยาว 1800px พาดข้ามไปถึงท่อน 14 — ทั้งช่วงนี้คือทางวิ่งชั้นบน
  // ไม่มีหลุมข้างใต้ ตกลงมาก็แค่กลับไปวิ่งพื้นปกติ
  (x) => {
    const j1 = x + -20;
    const j2 = x + 17;
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRun(x + 117, 28, 34),
        ...withKibble(lift(fishRun(x + 119, 28, 34), 42), 'all'),
        ...withShrimp(lift(fishRun(x + 133, 15, 56), 178), 'all'),
        ...withShrimp(lift(fishRun(x + 134, 15, 56), 136), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'ledge', x: x + 107, w: 1800, lift: 130 }],
      partial: true,
    };
  },
  // 44 — ครัวกลางคืน · ท่อน 14
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...lift(fishRun(x + 315, 25, 34), 41),
      ...withKibble(fishRun(x + 315, 25, 34), 'all'),
      ...withShrimp(lift(fishRun(x + 216, 17, 56), 137), 'all'),
      ...withShrimp(lift(fishRun(x + 217, 17, 56), 184), 'all'),
      ...fishRun(x + 1169, 9, 34),
    ],
    jumps: [],
    width: 1368,
  }),
  // 45 — ครัวกลางคืน · ท่อน 15
  (x) => {
    const j1 = x + 289;
    return {
      obs: [],
      pit: [{ x: j1 + HALF - 66, w: 132 }],
      fish: [
        ...fishRun(x + 516, 10, 34),
        ...withShrimp(fishJump(x + 296, 11)),
        ...fishRun(x + 113, 6, 34),
      ],
      jumps: [j1],
    };
  },
  // 46 — ครัวกลางคืน · ท่อน 16
  (x) => {
    const j1 = x + 191;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    return {
      obs: [],
      pit: [{ x: x + 200, w: 270 }],
      fish: [
        ...fishRun(x + 99, 3, 34),
        ...withKibble(fishDouble(j1, 10), 'all'),
        ...withKibble(lift(fishRun(x + 200, 1, 34), 17), 'all'),
        ...withKibble(lift(fishRun(x + 489, 1, 34), 10), 'all'),
        ...fishRun(x + 521, 8, 34),
      ],
      jumps: [j1, j2],
    };
  },
  // 47 — ครัวกลางคืน · ท่อน 17
  // พื้นลอยเหนือหลุมสองแท่งติดกัน — กดพลาดแท่งไหนก็ตกหลุมนั้น
  (x) => {
    const j1 = x + 174;
    const j2 = x + 443;
    return {
      obs: [],
      pit: [{ x: x + 216 + 24, w: 186 - 48 }, { x: x + 515 + 24, w: 186 - 48 }],
      plats: [
        { kind: 'ledge', x: x + 216, w: 186, lift: 90 },
        { kind: 'ledge', x: x + 515, w: 186, lift: 90 },
      ],
      fish: [
        ...fishRun(x + 728, 5, 34),
        ...withKibble(lift(fishRun(x + 241, 5, 34), 92), 'all'),
        ...withKibble(lift(fishRun(x + 539, 5, 34), 92), 'all'),
        ...fishRun(x + 36, 5, 34),
      ],
      jumps: [j1, j2],
      pickups: [{ kind: 'letter', x: x + 457 }],
    };
  },
  // 48 — ครัวกลางคืน · ท่อน 18
  (x) => {
    const j1 = x + 171;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    return {
      obs: [crateStack(j1 + DBL_PEAK - crate.w / 2, 3), lowBar(x + 608), lowBar(x + 887), lowBar(x + 1160)],
      pit: [],
      fish: [
        ...fishRun(x + 139, 3, 34),
        ...arcHigh(x + 169, 5),
        ...withShrimp(lift(fishRun(x + 257, 1, 34), 53)),
        ...withShrimp(lift(fishRun(x + 415, 1, 34), 53)),
        ...fishRun(x + 462, 30, 34),
        ...withShrimp(lift(fishRun(x + 1112, 1, 34), 37)),
        ...withShrimp(lift(fishRun(x + 828, 1, 34), 35)),
      ],
      jumps: [j1, j2],
      width: 1368,
    };
  },
  // 49 — ครัวกลางคืน · ท่อน 19
  (x) => ({
    obs: [],
    pit: [],
    fish: [...fishRun(x + 119, 6, 34), ...fishDots(x + 290, [[0,130],[26,130],[52,130],[78,130],[104,130],[156,130],[260,130],[468,130],[52,104],[156,104],[260,104],[468,104],[494,104],[52,78],[156,78],[260,78],[468,78],[52,52],[156,52],[260,52],[338,52],[364,52],[390,52],[468,52],[52,26],[156,26],[260,26],[312,26],[416,26],[468,26],[52,0],[156,0],[260,0],[312,0],[416,0],[468,0],[312,52],[364,130],[416,52],[338,104],[312,78],[390,104],[416,78],[520,78],[546,52],[572,26],[598,0],[598,26],[598,104],[598,130],[598,78],[598,52],[234,52],[182,52],[208,52]])],
    jumps: [],
  }),
  // 50 — ครัวกลางคืน · ท่อน 20
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...lift(fishDots(x + 178, [[0,130],[78,130],[156,130],[182,130],[208,130],[0,104],[52,104],[130,104],[234,104],[0,78],[26,78],[0,52],[26,52],[52,52],[234,52],[0,26],[78,26],[130,26],[234,26],[0,0],[104,0],[156,0],[182,0],[208,0],[156,52],[182,52],[208,52],[130,78]]), -10),
      ...withKibble(lift(fishDots(x + 320, [[286,26],[260,26],[260,52],[234,52],[234,78],[208,78],[208,104],[182,104],[182,130],[208,130],[234,130],[234,104],[260,78],[286,78],[312,130],[338,78],[312,78],[312,52],[286,52],[312,104],[338,104],[338,130],[364,130],[364,104],[260,104],[286,104],[260,0],[286,0]]), -11), 'all'),
      ...withKibble(fishRun(x + 739, 8, 89), 'all'),
    ],
    jumps: [],
    width: 2280,
  }),

  // ── สามท่อนสุดท้ายของครัวกลางคืน ──
  // ทำจากหน้าออกแบบด่าน (โหมดทั้งด่าน) แล้วส่งออกมาต่อท้าย
  // มาแทนท่อน 31 / 32 / 48 ซึ่งเลิกใช้แล้วแต่ยังต้องอยู่ในคลัง เพราะเลขท่อนหลังจากนั้น
  // อ้างถึงกันด้วยดัชนี ลบทิ้งเมื่อไหร่ route ของทุกด่านเลื่อนผิดหมดทันที

  // 51 — ครัวกลางคืน · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishDots(x + 631, [[0,130],[130,130],[182,130],[208,130],[234,130],[260,130],[338,130],[364,130],[390,130],[468,130],[650,130],[0,104],[26,104],[104,104],[130,104],[182,104],[312,104],[416,104],[468,104],[650,104],[0,78],[52,78],[78,78],[130,78],[182,78],[208,78],[234,78],[260,78],[312,78],[416,78],[494,78],[546,78],[572,78],[624,78],[0,52],[130,52],[182,52],[312,52],[416,52],[494,52],[0,26],[130,26],[182,26],[312,26],[416,26],[494,26],[598,26],[624,26],[0,0],[130,0],[182,0],[208,0],[234,0],[260,0],[338,0],[364,0],[390,0],[520,0],[598,0],[546,52],[520,26],[624,52],[572,52]]), -1), 'alternate'),
      ...withKibble(lift(fishDots(x + 1318, [[0,144],[24,144],[48,144],[72,144],[96,144],[96,120],[72,96],[48,72],[24,48],[0,0],[24,0],[48,0],[72,0],[96,0],[120,0],[120,144],[0,24]]), -10), 'alternate'),
      ...withKibble(lift(fishDots(x + 1523, [[0,144],[24,144],[48,144],[24,120],[24,96],[24,72],[24,48],[24,24],[0,0],[24,0],[48,0]]), -8), 'alternate'),
      ...lift(fishRun(x + 1501, 1, 24), 135),
      ...lift(fishRun(x + 1594, 1, 24), 137),
      ...lift(fishRun(x + 1502, 1, 24), -9),
      ...lift(fishRun(x + 1595, 1, 24), -9),
      ...withKibble(lift(fishDots(x + 1645, [[0,144],[96,144],[192,144],[216,144],[240,144],[0,120],[96,120],[168,120],[264,120],[96,96],[168,96],[0,72],[96,72],[168,72],[240,72],[264,72],[0,48],[96,48],[168,48],[264,48],[0,24],[96,24],[168,24],[264,24],[0,0],[96,0],[216,0],[240,0],[264,0],[72,24],[48,48],[24,72],[0,96],[216,72],[192,0]]), -9), 'alternate'),
      ...fishRun(x + 1950, 14, 34),
    ],
    jumps: [],
    partial: true,
    width: 2280,
  }),

  // 52 — ครัวกลางคืน · ท่อน 2
  (x) => {
    const j1 = x + 115;
    const j2 = x + 554;
    const j3 = x + 1099;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withKibble(arcMid(j1, 8), 'all'),
        ...withKibble(arcMid(j2, 8), 'all'),
        ...withKibble(arcMid(j3, 3), 'cluster'),
        ...fishRun(x + 1325, 6, 35),
        ...fishRun(x + 339, 7, 35),
        ...fishRun(x + 778, 10, 35),
        ...withKibble(lift(fishRun(x + 131, 1, 34), 27), 'all'),
        ...withKibble(lift(fishRun(x + 316, 1, 34), 21), 'all'),
        ...withKibble(lift(fishRun(x + 573, 1, 34), 29), 'all'),
        ...withKibble(lift(fishRun(x + 752, 2, 362), 21), 'cluster'),
        ...withKibble(lift(fishRun(x + 1300, 1, 34), 21), 'all'),
        ...withShrimp(lift(fishRun(x + 1161, 1, 34), 86), 'all'),
        ...withShrimp(lift(fishRun(x + 1256, 1, 34), 88), 'all'),
      ],
      jumps: [j1, j2, j3],
      partial: true,
      width: 1500,
    };
  },

  // 53 — ครัวกลางคืน · ท่อน 18
  (x) => {
    const j1 = x + 171;
    const j2 = x + 273;
    return {
      obs: [lowBar(x + 608), lowBar(x + 887), lowBar(x + 1160), crateStack(j1 + DBL_PEAK - crate.w / 2, 2)],
      pit: [],
      fish: [
        ...fishRun(x + 139, 3, 34),
        ...lift(fishRun(x + 298, 1, 34), 134.30000000000007),
        ...lift(fishRun(x + 319, 1, 34), 147.02000000000007),
        ...lift(fishRun(x + 346, 1, 34), 151.94000000000008),
        ...lift(fishRun(x + 366, 1, 34), 146.6000000000001),
        ...lift(fishRun(x + 387, 1, 34), 133.5200000000001),
        ...withShrimp(lift(fishRun(x + 257, 2, 158), 53), 'all'),
        ...fishRun(x + 462, 30, 34),
        ...withShrimp(lift(fishRun(x + 1112, 1, 34), 37), 'all'),
        ...withShrimp(lift(fishRun(x + 828, 1, 34), 35), 'all'),
      ],
      jumps: [j1, j2],
      width: 1368,
    };
  },

  // ── ยี่สิบท่อนของสวนกลางวัน ──
  // ทำจากหน้าออกแบบด่าน (โหมดทั้งด่าน) แล้วส่งออกมาต่อท้าย
  // เลขในคลังเริ่มที่ 54 เพราะ 51-53 เป็นของครัวกลางคืนไปแล้ว — เลขท่อนคือดัชนีในอาร์เรย์นี้
  // สลับหรือแทรกตรงกลางเมื่อไหร่ route ของทุกด่านชี้ผิดหมดทันที

  // 54 — สวนกลางวัน · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [...fishRun(x + 33, 22, 34)],
    jumps: [],
  }),

  // 55 — สวนกลางวัน · ท่อน 2
  (x) => {
    const j1 = x + 170;
    const j2 = x + 481;
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRun(x + 30, 4, 34),
        ...withKibble(fishJump(j1, 10), 'cluster'),
        ...withKibble(fishJump(j2, 10), 'cluster'),
        ...fishRun(x + 410, 2, 34),
        ...fishRun(x + 719, 2, 34),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'hill', x: x + 116, w: 320, h: 70 }, { kind: 'hill', x: x + 420, w: 320, h: 70 }],
    };
  },

  // 56 — สวนกลางวัน · ท่อน 3
  (x) => {
    const j1 = x + 180;
    const j2 = x + 501;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [{ x: j2 + HALF - 60, w: 120 }],
      fish: [
        ...fishRun(x + 28, 5, 34),
        ...fishJump(j1, 10),
        ...fishJump(j2, 10),
        ...fishRun(x + 395, 4, 34),
        ...fishRun(x + 715, 8, 34),
      ],
      jumps: [j1, j2],
      width: 971.5999999999999,
    };
  },

  // 57 — สวนกลางวัน · ท่อน 4
  (x) => {
    const j1 = x + 99;
    return {
      obs: [],
      pit: [{ x: x + 211 + 24, w: 309 }],
      fish: [
        ...fishRun(x + 17, 4, 34),
        ...withShrimp(lift(fishRun(x + 253, 9, 34), 91)),
        ...withKibble(lift(fishRun(x + 299, 6, 34), 120), 'all'),
        ...fishRun(x + 652, 4, 34),
      ],
      jumps: [j1],
      plats: [{ kind: 'ledge', x: x + 211, w: 357, lift: 95 }],
    };
  },

  // 58 — สวนกลางวัน · ท่อน 5
  (x) => {
    const j1 = x + 170;
    return {
      obs: [lowBar(x + 611)],
      pit: [{ x: j1 + HALF - 58, w: 116 }],
      fish: [
        ...fishRun(x + 30, 5, 34),
        ...fishJump(j1, 10),
        ...fishRun(x + 400, 15, 34),
      ],
      jumps: [j1],
    };
  },

  // 59 — สวนกลางวัน · ท่อน 6
  (x) => {
    const j1 = x + 210;
    const j2 = x + 491;
    const j3 = x + 772;
    const j4 = x + 1052;
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRun(x + 150, 47, 34),
        ...withKibble(lift(fishDots(x + 420, [[0,144],[96,144],[168,144],[192,144],[216,144],[240,144],[312,144],[480,144],[504,144],[528,144],[0,120],[96,120],[168,120],[312,120],[384,120],[456,120],[552,120],[0,96],[24,96],[96,96],[168,96],[312,96],[360,96],[456,96],[552,96],[0,72],[48,72],[96,72],[168,72],[192,72],[216,72],[240,72],[312,72],[336,72],[456,72],[552,72],[0,48],[72,48],[96,48],[168,48],[312,48],[360,48],[456,48],[552,48],[0,24],[96,24],[168,24],[312,24],[384,24],[456,24],[552,24],[0,0],[96,0],[168,0],[192,0],[216,0],[240,0],[312,0],[408,0],[480,0],[504,0],[528,0],[408,144]]), 31), 'all'),
        ...withKibble(lift(fishDots(x + 1110, [[48,144],[72,144],[96,144],[168,144],[288,144],[384,144],[504,144],[600,144],[24,120],[120,120],[168,120],[288,120],[360,120],[384,120],[408,120],[504,120],[600,120],[24,96],[168,96],[288,96],[504,96],[528,96],[600,96],[24,72],[168,72],[192,72],[216,72],[240,72],[264,72],[288,72],[504,72],[552,72],[600,72],[24,48],[168,48],[288,48],[336,48],[360,48],[384,48],[408,48],[432,48],[504,48],[576,48],[600,48],[24,24],[120,24],[168,24],[288,24],[336,24],[432,24],[504,24],[600,24],[48,0],[72,0],[96,0],[168,0],[288,0],[336,0],[432,0],[504,0],[600,0],[336,96],[336,72],[432,96],[432,72]]), 31), 'all'),
      ],
      jumps: [j1, j2, j3, j4],
      pickups: [{ kind: 'can', x: x + 294 }],
      partial: true,
      width: 1602,
    };
  },

  // 60 — สวนกลางวัน · ท่อน 7
  (x) => {
    const j1 = x + 210;
    const j2 = x + 492;
    const j3 = x + 772;
    const j4 = x + 1052;
    return {
      obs: [],
      pit: [],
      fish: [
        ...fishRun(x + 150, 1, 34),
        ...withShrimp(fishWave(x + 216, 14, 103, 4), 'all'),
        ...arcMid(x + 426, 11),
        ...withKibble(arcMid(x + 509, 11), 'all'),
        ...arcMid(x + 615, 11),
        ...withKibble(arcMid(x + 718, 11), 'all'),
        ...arcMid(x + 823, 11),
        ...withKibble(arcMid(x + 912, 11), 'all'),
        ...arcMid(x + 1025, 11),
        ...withKibble(arcMid(x + 1128, 11), 'all'),
        ...arcMid(x + 1235, 11),
        ...withKibble(arcMid(x + 1338, 11), 'all'),
        ...arcMid(x + 1436, 11),
        ...withKibble(arcMid(x + 318, 11), 'all'),
      ],
      jumps: [j1, j2, j3, j4],
      pickups: [{ kind: 'letter', x: x + 189 }],
      partial: true,
      width: 1602,
    };
  },

  // 61 — สวนกลางวัน · ท่อน 8
  (x) => {
    const j1 = x + 130;
    const j2 = x + 431;
    const j3 = x + 732;
    return {
      obs: [crateStack(j1 + HALF - crate.w / 2, 1), crateStack(j2 + HALF - crate.w / 2, 1), crateStack(j3 + HALF - crate.w / 2, 1)],
      pit: [],
      fish: [
        ...fishRun(x + 20, 4, 34),
        ...fishJump(j1, 9),
        ...fishJump(j2, 9),
        ...withKibble(fishJump(j3, 9), 'cluster'),
        ...fishRun(x + 357, 3, 34),
        ...fishRun(x + 654, 3, 34),
        ...fishRun(x + 947, 5, 34),
      ],
      jumps: [j1, j2, j3],
      width: 1062.3999999999999,
    };
  },

  // 62 — สวนกลางวัน · ท่อน 9
  // หลุมยาว 992 กินเลยไปถึงท่อนถัดไป — สองท่อนนี้เป็นคู่กัน ห้ามแยก
  (x) => {
    const j1 = x + 453;
    const j2 = x + 630;
    return {
      obs: [lowBar(x + 117)],
      pit: [{ x: x + 505, w: 992 }],
      fish: [
        ...fishRun(x + 54, 13, 34),
        ...withKibble(lift(fishRun(x + 531, 4, 34), 83), 'all'),
        ...lift(fishRun(x + 744, 4, 34), 83),
        ...withShrimp(lift(fishRun(x + 615, 4, 47), 152), 'all'),
        ...withShrimp(lift(fishRun(x + 829, 4, 47), 152), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'ledge', x: x + 509, w: 142, lift: 90 }, { kind: 'ledge', x: x + 724, w: 142, lift: 90 }],
    };
  },

  // 63 — สวนกลางวัน · ท่อน 10
  (x) => {
    const j1 = x + 83;
    const j2 = x + 309;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withKibble(lift(fishRun(x + 189, 4, 34), 84), 'all'),
        ...withKibble(lift(fishRun(x + 398, 10, 34), 85), 'alternate'),
        ...withShrimp(lift(fishRun(x + 305, 8, 47), 152), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'ledge', x: x + 172, w: 139, lift: 90 }, { kind: 'ledge', x: x + 367, w: 364, lift: 90 }],
    };
  },

  // 64 — สวนกลางวัน · ท่อน 11
  (x) => {
    const j1 = x + 130;
    const j2 = x + 431;
    const j3 = x + 732;
    return {
      obs: [crateStack(j2 + HALF - crate.w / 2, 1), crateStack(j3 + HALF - crate.w / 2, 1), crateStack(j1 + JUMP_PEAK - crate.w / 2, 2), groundSpike(x + 368), groundSpike(x + 672), groundSpike(x + 957)],
      pit: [],
      fish: [
        ...fishRun(x + 20, 3, 34),
        ...fishJump(j1, 9),
        ...fishJump(j2, 9),
        ...fishJump(j3, 9),
      ],
      jumps: [j1, j2, j3],
      hazards: [{ kind: 'bee', x: x + 701, phase: 0.000 }, { kind: 'bee', x: x + 396, phase: 0.000 }],
      pickups: [{ kind: 'nip', x: x + 40 }],
      width: 1062.3999999999999,
    };
  },

  // 65 — สวนกลางวัน · ท่อน 12
  (x) => {
    const j1 = x + 240;
    return {
      obs: [],
      pit: [{ x: j1 + HALF - 66, w: 132 }],
      fish: [
        ...withKibble(fishRun(x + -38, 9, 34), 'alternate'),
        ...withKibble(fishJump(j1, 11), 'alternate'),
        ...withKibble(fishRun(x + 453, 10, 34), 'alternate'),
      ],
      jumps: [j1],
      hazards: [{ kind: 'bee', x: x + 95, phase: 0.000 }, { kind: 'bee', x: x + 596, phase: 0.000 }],
    };
  },

  // 66 — สวนกลางวัน · ท่อน 13
  (x) => {
    const j1 = x + 230;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [],
      fish: [
        ...withKibble(fishRun(x + 35, 7, 34), 'alternate'),
        ...fishJump(j1, 15),
        ...withKibble(fishRun(x + 453, 10, 34), 'alternate'),
      ],
      jumps: [j1],
    };
  },

  // 67 — สวนกลางวัน · ท่อน 14
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...fishRun(x + 34, 6, 34),
      ...withKibble(fishJump(x + 244, 11), 'cluster'),
      ...withKibble(fishJump(x + 559, 11), 'cluster'),
      ...fishRun(x + 472, 3, 34),
    ],
    jumps: [],
    hazards: [{ kind: 'bee', x: x + 492, phase: 0.000 }],
    pickups: [{ kind: 'letter', x: x + 234 }],
    plats: [{ kind: 'hill', x: x + 186, w: 320, h: 70 }, { kind: 'hill', x: x + 496, w: 320, h: 70 }],
  }),

  // 68 — สวนกลางวัน · ท่อน 15
  (x) => {
    const j1 = x + 481;
    const j2 = x + 704;
    return {
      obs: [],
      pit: [{ x: x + 541, w: 648 }],
      fish: [
        ...withKibble(fishJump(x + 112, 10), 'cluster'),
        ...fishRun(x + 28, 3, 34),
        ...fishRun(x + 353, 5, 34),
        ...withKibble(lift(fishRun(x + 554, 6, 34), 53), 'alternate'),
        ...withKibble(lift(fishRun(x + 801, 4, 34), 114), 'alternate'),
        ...withShrimp(lift(fishRun(x + 554, 3, 56), 91), 'all'),
        ...withShrimp(lift(fishRun(x + 798, 2, 56), 152), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'hill', x: x + 58, w: 320, h: 70 }, { kind: 'ledge', x: x + 533, w: 251, lift: 60 }, { kind: 'ledge', x: x + 779, w: 175, lift: 110 }],
    };
  },

  // 69 — สวนกลางวัน · ท่อน 16
  (x) => {
    const j1 = x + 180;
    const j2 = x + 632;
    const j3 = x + 988;
    return {
      obs: [crateStack(x + 701, 1)],
      pit: [],
      fish: [
        ...fishJump(x + 623, 10),
        ...withKibble(lift(fishRun(x + 249, 6, 34), 53), 'alternate'),
        ...withShrimp(lift(fishRun(x + 303, 3, 56), 93), 'all'),
        ...fishRun(x + 497, 5, 34),
        ...fishRun(x + 828, 5, 34),
      ],
      jumps: [j1, j2, j3],
      pickups: [{ kind: 'magnet', x: x + 1055 }],
      plats: [{ kind: 'ledge', x: x + 190, w: 247, lift: 65 }],
      width: 971.5999999999999,
    };
  },

  // 70 — สวนกลางวัน · ท่อน 17
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withShrimp(fishRun(x + 189, 28, 43), 'all'),
      ...withKibble(lift(fishRun(x + 239, 28, 43), 44), 'all'),
      ...lift(fishRun(x + 187, 28, 43), 93),
      ...withShrimp(lift(fishRun(x + 242, 28, 43), 143), 'all'),
    ],
    jumps: [],
    width: 1368,
  }),

  // 71 — สวนกลางวัน · ท่อน 18
  (x) => {
    const j1 = x + 180;
    const j2 = x + 501;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [{ x: j2 + HALF - 60, w: 120 }],
      fish: [
        ...withKibble(fishRun(x + 47, 5, 34), 'alternate'),
        ...fishJump(j1, 10),
        ...fishJump(j2, 10),
        ...withKibble(fishRun(x + 397, 4, 34), 'alternate'),
      ],
      jumps: [j1, j2],
      pickups: [{ kind: 'letter', x: x + 96 }],
      width: 971.5999999999999,
    };
  },

  // 72 — สวนกลางวัน · ท่อน 19
  (x) => {
    const j1 = x + 297;
    const j2 = x + 551;
    return {
      obs: [lowBar(x + -63)],
      pit: [{ x: x + 347, w: 116 }, { x: j2 + HALF - 58, w: 116 }],
      fish: [
        ...fishRun(x + -259, 8, 34),
        ...fishJump(x + 299, 10),
        ...fishJump(x + 544, 10),
        ...fishRun(x + 6, 10, 34),
        ...withShrimp(fishRun(x + 529, 1, 34)),
      ],
      jumps: [j1, j2],
    };
  },

  // 73 — สวนกลางวัน · ท่อน 20
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...fishRun(x + -3, 21, 34),
      ...withKibble(fishDots(x + 723, [[0,150],[120,150],[180,150],[210,150],[330,150],[360,150],[450,150],[480,150],[510,150],[540,150],[0,120],[120,120],[210,120],[390,120],[450,120],[0,90],[30,90],[120,90],[210,90],[270,90],[450,90],[0,60],[60,60],[120,60],[210,60],[270,60],[450,60],[0,30],[90,30],[120,30],[210,30],[390,30],[450,30],[0,0],[120,0],[180,0],[210,0],[300,0],[330,0],[360,0],[450,0],[480,0],[510,0],[540,0],[240,150],[240,0],[300,150],[270,120],[270,30],[480,60],[510,60],[540,60]]), 'all'),
      ...fishRun(x + 1312, 6, 34),
      ...withShrimp(lift(fishRun(x + 653, 1, 34), 76)),
      ...withShrimp(lift(fishRun(x + 1134, 1, 34), 221)),
      ...withShrimp(lift(fishRun(x + 1368, 1, 34), 76)),
      ...withShrimp(lift(fishRun(x + 835, 1, 34), 222)),
    ],
    jumps: [],
    width: 1368,
  }),
  // 74 — ครัวกลางคืน · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishRun(x + 631, 2, 130), 129), 'alternate'),
      ...lift(fishRun(x + 813, 2, 26), 129),
      ...withKibble(lift(fishRun(x + 865, 1, 34), 129), 'all'),
      ...lift(fishRun(x + 891, 2, 78), 129),
      ...withKibble(lift(fishRun(x + 995, 1, 34), 129), 'all'),
      ...lift(fishRun(x + 1021, 2, 78), 129),
      ...withKibble(lift(fishRun(x + 1281, 1, 34), 129), 'all'),
      ...lift(fishRun(x + 631, 2, 26), 103),
      ...withKibble(lift(fishRun(x + 735, 1, 34), 103), 'all'),
      ...lift(fishRun(x + 761, 2, 52), 103),
      ...withKibble(lift(fishRun(x + 943, 1, 34), 103), 'all'),
      ...lift(fishRun(x + 1047, 2, 52), 103),
      ...withKibble(lift(fishRun(x + 1281, 1, 34), 103), 'all'),
      ...lift(fishRun(x + 631, 2, 52), 77),
      ...withKibble(lift(fishRun(x + 709, 1, 34), 77), 'all'),
      ...lift(fishRun(x + 761, 2, 52), 77),
      ...withKibble(lift(fishRun(x + 839, 1, 34), 77), 'all'),
      ...lift(fishRun(x + 865, 2, 26), 77),
      ...withKibble(lift(fishRun(x + 943, 1, 34), 77), 'all'),
      ...lift(fishRun(x + 1047, 2, 78), 77),
      ...withKibble(lift(fishRun(x + 1177, 1, 34), 77), 'all'),
      ...lift(fishRun(x + 1203, 2, 52), 77),
      ...withKibble(lift(fishRun(x + 631, 1, 34), 51), 'all'),
      ...lift(fishRun(x + 761, 2, 52), 51),
      ...withKibble(lift(fishRun(x + 943, 1, 34), 51), 'all'),
      ...lift(fishRun(x + 1047, 2, 78), 51),
      ...withKibble(lift(fishRun(x + 631, 1, 34), 25), 'all'),
      ...lift(fishRun(x + 761, 2, 52), 25),
      ...withKibble(lift(fishRun(x + 943, 1, 34), 25), 'all'),
      ...lift(fishRun(x + 1047, 2, 78), 25),
      ...withKibble(lift(fishRun(x + 1229, 1, 34), 25), 'all'),
      ...lift(fishRun(x + 1255, 1, 34), 25),
      ...withKibble(lift(fishRun(x + 631, 2, 130), -1), 'alternate'),
      ...lift(fishRun(x + 813, 2, 26), -1),
      ...withKibble(lift(fishRun(x + 865, 1, 34), -1), 'all'),
      ...lift(fishRun(x + 891, 2, 78), -1),
      ...withKibble(lift(fishRun(x + 995, 1, 34), -1), 'all'),
      ...lift(fishRun(x + 1021, 2, 130), -1),
      ...withKibble(lift(fishRun(x + 1229, 1, 34), -1), 'all'),
      ...lift(fishRun(x + 1177, 1, 34), 51),
      ...lift(fishRun(x + 1151, 1, 34), 25),
      ...withKibble(lift(fishRun(x + 1255, 1, 34), 51), 'all'),
      ...lift(fishRun(x + 1203, 1, 34), 51),
      ...withKibble(lift(fishRun(x + 1318, 5, 24), 134), 'alternate'),
      ...lift(fishRun(x + 1414, 1, 34), 110),
      ...lift(fishRun(x + 1390, 1, 34), 86),
      ...withKibble(lift(fishRun(x + 1366, 1, 34), 62), 'all'),
      ...lift(fishRun(x + 1342, 1, 34), 38),
      ...withKibble(lift(fishRun(x + 1318, 6, 24), -10), 'alternate'),
      ...lift(fishRun(x + 1438, 1, 34), 134),
      ...withKibble(lift(fishRun(x + 1318, 1, 34), 14), 'all'),
      ...withKibble(lift(fishRun(x + 1523, 3, 24), 136), 'alternate'),
      ...lift(fishRun(x + 1547, 1, 34), 112),
      ...withKibble(lift(fishRun(x + 1547, 1, 34), 88), 'all'),
      ...lift(fishRun(x + 1547, 1, 34), 64),
      ...lift(fishRun(x + 1547, 1, 34), 40),
      ...withKibble(lift(fishRun(x + 1547, 1, 34), 16), 'all'),
      ...lift(fishRun(x + 1523, 2, 24), -8),
      ...withKibble(lift(fishRun(x + 1571, 1, 34), -8), 'all'),
      ...lift(fishRun(x + 1501, 1, 34), 135),
      ...lift(fishRun(x + 1594, 1, 34), 137),
      ...lift(fishRun(x + 1502, 2, 93), -9),
      ...withKibble(lift(fishRun(x + 1645, 3, 96), 135), 'alternate'),
      ...withKibble(lift(fishRun(x + 1861, 2, 24), 135), 'alternate'),
      ...lift(fishRun(x + 1645, 2, 96), 111),
      ...withKibble(lift(fishRun(x + 1813, 1, 34), 111), 'all'),
      ...lift(fishRun(x + 1909, 1, 34), 111),
      ...withKibble(lift(fishRun(x + 1741, 2, 72), 87), 'alternate'),
      ...lift(fishRun(x + 1645, 2, 96), 63),
      ...withKibble(lift(fishRun(x + 1813, 1, 34), 63), 'all'),
      ...lift(fishRun(x + 1885, 2, 24), 63),
      ...withKibble(lift(fishRun(x + 1645, 1, 34), 39), 'all'),
      ...lift(fishRun(x + 1741, 2, 72), 39),
      ...withKibble(lift(fishRun(x + 1909, 1, 34), 39), 'all'),
      ...lift(fishRun(x + 1645, 2, 96), 15),
      ...withKibble(lift(fishRun(x + 1813, 1, 34), 15), 'all'),
      ...lift(fishRun(x + 1909, 1, 34), 15),
      ...withKibble(lift(fishRun(x + 1645, 2, 96), -9), 'alternate'),
      ...lift(fishRun(x + 1861, 2, 24), -9),
      ...withKibble(lift(fishRun(x + 1909, 1, 34), -9), 'all'),
      ...lift(fishRun(x + 1717, 1, 34), 15),
      ...lift(fishRun(x + 1693, 1, 34), 39),
      ...withKibble(lift(fishRun(x + 1669, 1, 34), 63), 'all'),
      ...lift(fishRun(x + 1645, 1, 34), 87),
      ...lift(fishRun(x + 1861, 1, 34), 63),
      ...withKibble(lift(fishRun(x + 1837, 1, 34), -9), 'all'),
      ...withTreat(fishRun(x + 1950, 14, 34), 'jelly'),
    ],
    jumps: [],
    partial: true,
    width: 2280,
  }),
  // 75 — ครัวกลางคืน · ท่อน 2
  (x) => {
    const j1 = x + 115;
    const j2 = x + 554;
    const j3 = x + 1099;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withKibble(arcMid(j1, 8), 'all'),
        ...withKibble(arcMid(j2, 8), 'all'),
        ...withKibble(arcMid(j3, 3), 'cluster'),
        ...withTreat(fishRun(x + 1325, 6, 35), 'jelly'),
        ...withTreat(fishRun(x + 339, 7, 35), 'jelly'),
        ...withTreat(fishRun(x + 778, 10, 35), 'jelly'),
        ...withKibble(lift(fishRun(x + 131, 1, 34), 27), 'all'),
        ...withKibble(lift(fishRun(x + 316, 1, 34), 21), 'all'),
        ...withKibble(lift(fishRun(x + 573, 1, 34), 29), 'all'),
        ...withKibble(lift(fishRun(x + 752, 2, 362), 21), 'cluster'),
        ...withKibble(lift(fishRun(x + 1300, 1, 34), 21), 'all'),
        ...withShrimp(lift(fishRun(x + 1161, 1, 34), 86), 'all'),
        ...withShrimp(lift(fishRun(x + 1256, 1, 34), 88), 'all'),
      ],
      jumps: [j1, j2, j3],
      partial: true,
      width: 1500,
    };
  },
  // 76 — ครัวกลางคืน · ท่อน 3
  (x) => {
    const j1 = x + 198;
    return {
      obs: [groundSpike(x + 259), groundSpike(x + 311)],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 40, 5, 34), 'jelly'),
        ...fishJump(j1, 11),
        ...withTreat(fishRun(x + 433, 6, 35), 'jelly'),
      ],
      jumps: [j1],
    };
  },
  // 77 — ครัวกลางคืน · ท่อน 4
  (x) => {
    const j1 = x + -155;
    const j2 = x + 309;
    return {
      obs: [crateStack(x + 563, 3), crateStack(x + 507, 1), crateStack(x + 620, 2), groundSpike(j2 + DBL_SPAN - spike.w / 2), crateStack(x + 679, 3)],
      pit: [{ x: x + 39, w: 215 }],
      fish: [...withKibble(lift(fishRun(x + 33, 7, 38), 105), 'alternate')],
      jumps: [j1, j2],
      pickups: [{ kind: 'nip', x: x + 435 }],
    };
  },
  // 78 — ครัวกลางคืน · ท่อน 5
  (x) => {
    const j1 = x + 651;
    return {
      obs: [crateStack(x + -20, 1), groundSpike(x + 5), groundSpike(x + 49), crateStack(x + 98, 2), crateStack(x + 153, 1), crateStack(x + 271, 1), groundSpike(x + 220), crateStack(x + 331, 3), groundSpike(x + 324), crateStack(x + 385, 2), crateStack(x + 440, 2), crateStack(x + 506, 1), groundSpike(x + 472), groundSpike(x + 516), crateStack(x + 555, 3), crateStack(x + 605, 1)],
      pit: [],
      fish: [],
      jumps: [j1],
      pickups: [{ kind: 'magnet', x: x + 733 }],
    };
  },
  // 79 — ครัวกลางคืน · ท่อน 6
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishRun(x + 117, 28, 56), 212), 'alternate'),
      ...withShrimp(lift(fishRun(x + 124, 28, 56), 152), 'all'),
      ...withTreat(fishRun(x + 120, 28, 56), 'jelly'),
      ...withShrimp(lift(fishRun(x + 121, 28, 56), 53), 'all'),
      ...withKibble(lift(fishRun(x + 124, 28, 56), 105), 'alternate'),
    ],
    jumps: [],
    pickups: [{ kind: 'letter', x: x + 62 }],
  }),
  // 80 — ครัวกลางคืน · ท่อน 9
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishRun(x + 242, 1, 34), 105.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 218, 2, 48), 105.44000000000008), 'cluster'),
      ...withKibble(lift(fishRun(x + 242, 1, 34), 129.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 242, 1, 34), 81.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 225, 2, 34.56), 122.72000000000008), 'cluster'),
      ...withKibble(lift(fishRun(x + 225, 2, 34.56), 88.16000000000008), 'cluster'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 105.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 530, 2, 48), 105.44000000000008), 'cluster'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 129.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 81.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 537, 2, 34.56), 122.72000000000008), 'cluster'),
      ...withKibble(lift(fishRun(x + 537, 2, 34.56), 88.16000000000008), 'cluster'),
      ...withTreat(fishRun(x + 271, 8, 34), 'jelly'),
      ...withShrimp(lift(fishRun(x + 392, 1, 34), 64), 'all'),
      ...withKibble(lift(fishRun(x + 499, 6, 34), 43), 'cluster'),
      ...withKibble(lift(fishRun(x + 114, 6, 34), 37), 'cluster'),
    ],
    jumps: [],
  }),
  // 81 — ครัวกลางคืน · ท่อน 10
  (x) => {
    const j1 = x + 269;
    const j2 = x + 500;
    const j3 = x + 568;
    return {
      obs: [propObs(j1 + JUMP_PEAK - 23, 'nightKitchen_Obstacle_Single_01'), propObs(j2 + DBL_PEAK - 35, 'nightKitchen_Obstacle_Single_02')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 31, 8, 34), 'jelly'),
        ...fishJump(j1, 9),
        ...withTreat(fishRun(x + 489, 3, 34), 'jelly'),
        ...withKibble(fishJump(j3, 9), 'cluster'),
      ],
      jumps: [j1, j2, j3],
    };
  },
  // 82 — ครัวกลางคืน · ท่อน 11
  (x) => ({
    obs: [propObs(x + 146, 'nightKitchen_Obstacle_Crouch_03'), propObs(x + 468, 'nightKitchen_Obstacle_Crouch_03')],
    pit: [],
    fish: [...withTreat(fishRun(x + 30, 22, 34), 'jelly'), ...withShrimp(lift(fishRun(x + 407, 2, 330), 38), 'all')],
    jumps: [],
  }),
  // 83 — ครัวกลางคืน · ท่อน 12
  (x) => {
    const j1 = x + 202;
    return {
      obs: [propObs(x + 519, 'nightKitchen_Obstacle_Crouch_02')],
      pit: [],
      fish: [...withTreat(fishRun(x + 22, 6, 34), 'jelly'), ...withTreat(fishRun(x + 348, 15, 34), 'jelly')],
      jumps: [j1],
      pickups: [{ kind: 'can', x: x + 272 }],
    };
  },
  // 84 — ครัวกลางคืน · ท่อน 14
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...lift(fishRun(x + 315, 25, 34), 41),
      ...withKibble(fishRun(x + 315, 25, 34), 'all'),
      ...withShrimp(lift(fishRun(x + 216, 17, 56), 137), 'all'),
      ...withShrimp(lift(fishRun(x + 217, 17, 56), 184), 'all'),
      ...withTreat(fishRun(x + 1169, 7, 34), 'jelly'),
    ],
    jumps: [],
    width: 1368,
  }),
  // 85 — ครัวกลางคืน · ท่อน 15
  (x) => {
    const j1 = x + 289;
    return {
      obs: [],
      pit: [{ x: j1 + HALF - 66, w: 132 }],
      fish: [
        ...fishRun(x + 516, 10, 34),
        ...lift(fishRun(x + 316, 1, 34), 36.54000000000002),
        ...lift(fishRun(x + 337, 1, 34), 65.34000000000003),
        ...lift(fishRun(x + 350, 1, 34), 80.24000000000004),
        ...withShrimp(lift(fishRun(x + 405, 1, 34), 105.44000000000008), 'all'),
        ...lift(fishRun(x + 459, 1, 34), 75.60000000000008),
        ...lift(fishRun(x + 473, 1, 34), 59.54000000000008),
        ...lift(fishRun(x + 493, 1, 34), 29.000000000000057),
        ...fishRun(x + 43, 8, 34),
      ],
      jumps: [j1],
    };
  },
  // 86 — ครัวกลางคืน · ท่อน 16
  (x) => {
    const j1 = x + 191;
    const j2 = x + 293;
    return {
      obs: [],
      pit: [{ x: x + 200, w: 270 }],
      fish: [
        ...fishRun(x + 99, 3, 34),
        ...withKibble(fishDouble(j1, 10), 'all'),
        ...withKibble(lift(fishRun(x + 200, 1, 34), 17), 'all'),
        ...withKibble(lift(fishRun(x + 489, 1, 34), 10), 'all'),
        ...withTreat(fishRun(x + 521, 8, 34), 'jelly'),
      ],
      jumps: [j1, j2],
    };
  },
  // 87 — ครัวกลางคืน · ท่อน 17
  (x) => {
    const j1 = x + 174;
    const j2 = x + 443;
    return {
      obs: [],
      pit: [{ x: x + 240, w: 138 }, { x: x + 539, w: 138 }],
      fish: [
        ...withTreat(fishRun(x + 728, 5, 34), 'jelly'),
        ...withKibble(lift(fishRun(x + 241, 5, 34), 92), 'all'),
        ...withKibble(lift(fishRun(x + 539, 5, 34), 92), 'all'),
        ...withTreat(fishRun(x + 36, 5, 34), 'jelly'),
      ],
      jumps: [j1, j2],
      pickups: [{ kind: 'letter', x: x + 457 }],
    };
  },
  // 88 — ครัวกลางคืน · ท่อน 18
  (x) => {
    const j1 = x + 171;
    const j2 = x + 273;
    return {
      obs: [propObs(j1 + DBL_PEAK - 50, 'nightKitchen_Obstacle_Single_03'), propObs(x + 667, 'nightKitchen_Obstacle_Crouch_01'), propObs(x + 894, 'nightKitchen_Obstacle_Crouch_02'), propObs(x + 1173, 'nightKitchen_Obstacle_Crouch_03')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 139, 3, 34), 'jelly'),
        ...lift(fishRun(x + 298, 1, 34), 134.30000000000007),
        ...lift(fishRun(x + 319, 1, 34), 147.02000000000007),
        ...lift(fishRun(x + 346, 1, 34), 151.94000000000008),
        ...lift(fishRun(x + 366, 1, 34), 146.6000000000001),
        ...lift(fishRun(x + 387, 1, 34), 133.5200000000001),
        ...withShrimp(lift(fishRun(x + 257, 2, 158), 53), 'all'),
        ...withTreat(fishRun(x + 462, 30, 34), 'jelly'),
        ...withShrimp(lift(fishRun(x + 1112, 1, 34), 37), 'all'),
        ...withShrimp(lift(fishRun(x + 828, 1, 34), 35), 'all'),
      ],
      jumps: [j1, j2],
      width: 1368,
    };
  },
  // 89 — ครัวกลางคืน · ท่อน 19
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withTreat(fishRun(x + 119, 6, 34), 'jelly'),
      ...lift(fishRun(x + 290, 5, 26), 130),
      ...lift(fishRun(x + 446, 2, 104), 130),
      ...lift(fishRun(x + 758, 1, 34), 130),
      ...lift(fishRun(x + 342, 3, 104), 104),
      ...lift(fishRun(x + 758, 2, 26), 104),
      ...lift(fishRun(x + 342, 3, 104), 78),
      ...lift(fishRun(x + 758, 1, 34), 78),
      ...lift(fishRun(x + 342, 3, 104), 52),
      ...lift(fishRun(x + 628, 3, 26), 52),
      ...lift(fishRun(x + 758, 1, 34), 52),
      ...lift(fishRun(x + 342, 3, 104), 26),
      ...lift(fishRun(x + 602, 2, 104), 26),
      ...lift(fishRun(x + 758, 1, 34), 26),
      ...fishRun(x + 342, 3, 104),
      ...fishRun(x + 602, 2, 104),
      ...fishRun(x + 758, 1, 34),
      ...lift(fishRun(x + 602, 1, 34), 52),
      ...lift(fishRun(x + 654, 1, 34), 130),
      ...lift(fishRun(x + 706, 1, 34), 52),
      ...lift(fishRun(x + 628, 1, 34), 104),
      ...lift(fishRun(x + 602, 1, 34), 78),
      ...lift(fishRun(x + 680, 1, 34), 104),
      ...lift(fishRun(x + 706, 2, 104), 78),
      ...lift(fishRun(x + 836, 1, 34), 52),
      ...lift(fishRun(x + 862, 1, 34), 26),
      ...fishRun(x + 888, 1, 34),
      ...lift(fishRun(x + 888, 1, 34), 26),
      ...lift(fishRun(x + 888, 1, 34), 104),
      ...lift(fishRun(x + 888, 1, 34), 130),
      ...lift(fishRun(x + 888, 1, 34), 78),
      ...lift(fishRun(x + 888, 1, 34), 52),
      ...lift(fishRun(x + 524, 1, 34), 52),
      ...lift(fishRun(x + 472, 2, 26), 52),
    ],
    jumps: [],
  }),
  // 90 — ครัวกลางคืน · ท่อน 20
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...lift(fishRun(x + 178, 3, 78), 120),
      ...lift(fishRun(x + 360, 2, 26), 120),
      ...lift(fishRun(x + 178, 2, 52), 94),
      ...lift(fishRun(x + 308, 2, 104), 94),
      ...lift(fishRun(x + 178, 2, 26), 68),
      ...lift(fishRun(x + 178, 3, 26), 42),
      ...lift(fishRun(x + 412, 1, 34), 42),
      ...lift(fishRun(x + 178, 2, 78), 16),
      ...lift(fishRun(x + 308, 2, 104), 16),
      ...lift(fishRun(x + 178, 2, 104), -10),
      ...lift(fishRun(x + 334, 3, 26), -10),
      ...lift(fishRun(x + 334, 3, 26), 42),
      ...lift(fishRun(x + 308, 1, 34), 68),
      ...withKibble(lift(fishRun(x + 606, 1, 34), 15), 'all'),
      ...withKibble(lift(fishRun(x + 580, 1, 34), 15), 'all'),
      ...withKibble(lift(fishRun(x + 580, 1, 34), 41), 'all'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 41), 'all'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 67), 'all'),
      ...withKibble(lift(fishRun(x + 528, 1, 34), 67), 'all'),
      ...withKibble(lift(fishRun(x + 528, 1, 34), 93), 'all'),
      ...withKibble(lift(fishRun(x + 502, 1, 34), 93), 'all'),
      ...withKibble(lift(fishRun(x + 502, 3, 26), 119), 'cluster'),
      ...withKibble(lift(fishRun(x + 554, 1, 34), 93), 'all'),
      ...withKibble(lift(fishRun(x + 580, 2, 26), 67), 'cluster'),
      ...withKibble(lift(fishRun(x + 632, 1, 34), 119), 'all'),
      ...withKibble(lift(fishRun(x + 658, 1, 34), 67), 'all'),
      ...withKibble(lift(fishRun(x + 632, 1, 34), 67), 'all'),
      ...withKibble(lift(fishRun(x + 632, 1, 34), 41), 'all'),
      ...withKibble(lift(fishRun(x + 606, 1, 34), 41), 'all'),
      ...withKibble(lift(fishRun(x + 632, 2, 26), 93), 'cluster'),
      ...withKibble(lift(fishRun(x + 658, 2, 26), 119), 'cluster'),
      ...withKibble(lift(fishRun(x + 684, 1, 34), 93), 'all'),
      ...withKibble(lift(fishRun(x + 580, 2, 26), 93), 'cluster'),
      ...withKibble(lift(fishRun(x + 580, 2, 26), -11), 'cluster'),
      ...withKibble(fishRun(x + 739, 8, 89), 'all'),
    ],
    jumps: [],
    width: 2280,
  }),
  // 91 — สวนกลางวัน · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [...withTreat(fishRun(x + 33, 22, 34), 'jelly')],
    jumps: [],
  }),
  // 92 — สวนกลางวัน · ท่อน 2
  (x) => {
    const j1 = x + 170;
    const j2 = x + 481;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 20, 5, 34), 'jelly'),
        ...withKibble(fishJump(j1, 10), 'cluster'),
        ...withKibble(fishJump(j2, 10), 'cluster'),
        ...withTreat(fishRun(x + 410, 2, 34), 'jelly'),
        ...withTreat(fishRun(x + 719, 2, 34), 'jelly'),
      ],
      jumps: [j1, j2],
    };
  },
  // 93 — สวนกลางวัน · ท่อน 3
  (x) => {
    const j1 = x + 180;
    const j2 = x + 501;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [{ x: j2 + HALF - 60, w: 120 }],
      fish: [
        ...withTreat(fishRun(x + 28, 5, 34), 'jelly'),
        ...fishJump(j1, 10),
        ...fishJump(j2, 10),
        ...withTreat(fishRun(x + 395, 4, 34), 'jelly'),
        ...withTreat(fishRun(x + 715, 8, 34), 'jelly'),
      ],
      jumps: [j1, j2],
      width: 971.5999999999999,
    };
  },
  // 94 — สวนกลางวัน · ท่อน 4
  (x) => {
    const j1 = x + 99;
    return {
      obs: [],
      pit: [{ x: x + 235, w: 309 }],
      fish: [
        ...withTreat(fishRun(x + 17, 4, 34), 'jelly'),
        ...withShrimp(lift(fishRun(x + 253, 9, 34), 91)),
        ...withKibble(lift(fishRun(x + 299, 6, 34), 120), 'all'),
        ...withTreat(fishRun(x + 638, 5, 34), 'jelly'),
        ...withTreat(lift(fishRun(x + 384, 1, 34), 164), 'crystal', 'top'),
      ],
      jumps: [j1],
      plats: [{ kind: 'ledge', x: x + 229, w: 313, lift: 89 }],
    };
  },
  // 95 — สวนกลางวัน · ท่อน 5
  (x) => {
    const j1 = x + 170;
    return {
      obs: [propObs(x + 619, 'flowerGarden_Obstacle_Crouch_03')],
      pit: [{ x: j1 + HALF - 58, w: 116 }],
      fish: [
        ...withTreat(fishRun(x + 44, 5, 34), 'jelly'),
        ...fishJump(j1, 10),
        ...withTreat(fishRun(x + 400, 15, 34), 'jelly'),
      ],
      jumps: [j1],
    };
  },
  // 96 — สวนกลางวัน · ท่อน 6
  (x) => {
    const j1 = x + 210;
    const j2 = x + 491;
    const j3 = x + 772;
    const j4 = x + 1052;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 150, 44, 34), 'jelly'),
        ...fishRun(x + 1646, 3, 34),
        ...withKibble(lift(fishRun(x + 420, 2, 96), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 588, 4, 24), 175), 'all'),
        ...withKibble(lift(fishRun(x + 732, 2, 168), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 924, 2, 24), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 420, 2, 96), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 588, 2, 144), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 804, 2, 72), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 972, 1, 34), 151), 'all'),
        ...withKibble(lift(fishRun(x + 420, 2, 24), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 516, 2, 72), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 732, 2, 48), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 876, 2, 96), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 420, 3, 48), 103), 'cluster'),
        ...withKibble(lift(fishRun(x + 588, 4, 24), 103), 'all'),
        ...withKibble(lift(fishRun(x + 732, 2, 24), 103), 'cluster'),
        ...withKibble(lift(fishRun(x + 876, 2, 96), 103), 'cluster'),
        ...withKibble(lift(fishRun(x + 420, 2, 72), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 516, 2, 72), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 732, 2, 48), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 876, 2, 96), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 420, 2, 96), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 588, 2, 144), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 804, 2, 72), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 972, 1, 34), 55), 'all'),
        ...withKibble(lift(fishRun(x + 420, 2, 96), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 588, 4, 24), 31), 'all'),
        ...withKibble(lift(fishRun(x + 732, 2, 96), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 900, 3, 24), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 828, 2, 330), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 1182, 2, 24), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 1278, 2, 120), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 1494, 2, 120), 175), 'cluster'),
        ...withKibble(lift(fishRun(x + 1710, 1, 34), 175), 'all'),
        ...withKibble(lift(fishRun(x + 1134, 2, 96), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 1278, 2, 120), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 1470, 3, 24), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 1614, 2, 96), 151), 'cluster'),
        ...withKibble(lift(fishRun(x + 1134, 2, 144), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 1398, 2, 216), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 1638, 2, 72), 127), 'cluster'),
        ...withKibble(lift(fishRun(x + 1134, 2, 144), 103), 'cluster'),
        ...withKibble(lift(fishRun(x + 1302, 5, 24), 103), 'all'),
        ...withKibble(lift(fishRun(x + 1614, 3, 48), 103), 'cluster'),
        ...withKibble(lift(fishRun(x + 1134, 2, 144), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 1398, 2, 48), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 1470, 4, 24), 79), 'all'),
        ...withKibble(lift(fishRun(x + 1614, 2, 72), 79), 'cluster'),
        ...withKibble(lift(fishRun(x + 1710, 1, 34), 79), 'all'),
        ...withKibble(lift(fishRun(x + 1134, 2, 96), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 1278, 2, 120), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 1446, 2, 96), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 1614, 2, 96), 55), 'cluster'),
        ...withKibble(lift(fishRun(x + 1158, 3, 24), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 1278, 2, 120), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 1446, 2, 96), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 1614, 2, 96), 31), 'cluster'),
        ...withKibble(lift(fishRun(x + 1446, 1, 34), 127), 'all'),
        ...withKibble(lift(fishRun(x + 1446, 1, 34), 103), 'all'),
        ...withKibble(lift(fishRun(x + 1542, 1, 34), 127), 'all'),
        ...withKibble(lift(fishRun(x + 1542, 1, 34), 103), 'all'),
      ],
      jumps: [j1, j2, j3, j4],
      pickups: [{ kind: 'can', x: x + 294 }],
      partial: true,
      width: 1602,
    };
  },
  // 97 — สวนกลางวัน · ท่อน 7
  (x) => {
    const j1 = x + 210;
    const j2 = x + 492;
    const j3 = x + 772;
    const j4 = x + 1052;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withShrimp(fishRun(x + 150, 2, 66)),
        ...withShrimp(lift(fishRun(x + 319, 1, 34), 21.397580513235084), 'all'),
        ...withShrimp(lift(fishRun(x + 422, 1, 34), 24.310422309820808), 'all'),
        ...withShrimp(lift(fishRun(x + 525, 1, 34), 6.22220727147652), 'all'),
        ...withShrimp(lift(fishRun(x + 628, 1, 34), 17.241189114260692), 'all'),
        ...withShrimp(lift(fishRun(x + 731, 1, 34), 25.810430726549384), 'all'),
        ...withShrimp(lift(fishRun(x + 834, 2, 103), 12.082802473137974), 'all'),
        ...withShrimp(lift(fishRun(x + 1040, 1, 34), 25.810430726549384), 'all'),
        ...withShrimp(lift(fishRun(x + 1143, 1, 34), 17.241189114260692), 'all'),
        ...withShrimp(lift(fishRun(x + 1246, 1, 34), 6.22220727147652), 'all'),
        ...withShrimp(lift(fishRun(x + 1349, 1, 34), 24.31042230982075), 'all'),
        ...withShrimp(lift(fishRun(x + 1452, 1, 34), 21.397580513235084), 'all'),
        ...withShrimp(fishRun(x + 1555, 1, 34), 'all'),
        ...lift(fishRun(x + 460, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 474, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 487, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 508, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 521, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 535, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 548, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 562, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 582, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 596, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 610, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 543, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 557, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 570, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 591, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 604, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 618, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 631, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 645, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 665, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 679, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 693, 1, 34), 50.220000000000084), 'all'),
        ...lift(fishRun(x + 649, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 663, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 676, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 697, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 710, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 724, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 737, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 751, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 771, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 785, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 799, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 752, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 766, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 779, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 800, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 813, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 827, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 840, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 854, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 874, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 888, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 902, 1, 34), 50.220000000000084), 'all'),
        ...lift(fishRun(x + 857, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 871, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 884, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 905, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 918, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 932, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 945, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 959, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 979, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 993, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 1007, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 946, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 960, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 973, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 994, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 1007, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 1021, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 1034, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 1048, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1068, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1082, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1096, 1, 34), 50.220000000000084), 'all'),
        ...lift(fishRun(x + 1059, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 1073, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 1086, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 1107, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 1120, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 1134, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 1147, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 1161, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 1181, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 1195, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 1209, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 1162, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 1176, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 1189, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 1210, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 1223, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 1237, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 1250, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 1264, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1284, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1298, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1312, 1, 34), 50.220000000000084), 'all'),
        ...lift(fishRun(x + 1269, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 1283, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 1296, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 1317, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 1330, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 1344, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 1357, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 1371, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 1391, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 1405, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 1419, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 1372, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 1386, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 1399, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 1420, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 1433, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 1447, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 1460, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 1474, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1494, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1508, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 1522, 1, 34), 50.220000000000084), 'all'),
        ...lift(fishRun(x + 1470, 1, 34), 56.60000000000002),
        ...lift(fishRun(x + 1484, 1, 34), 73.22000000000003),
        ...lift(fishRun(x + 1497, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 1518, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 1531, 1, 34), 104.30000000000007),
        ...lift(fishRun(x + 1545, 1, 34), 105.44000000000008),
        ...lift(fishRun(x + 1558, 1, 34), 103.1400000000001),
        ...lift(fishRun(x + 1572, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 1592, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 1606, 1, 34), 68.00000000000009),
        ...lift(fishRun(x + 1620, 1, 34), 50.220000000000084),
        ...withKibble(lift(fishRun(x + 352, 1, 34), 56.60000000000002), 'all'),
        ...withKibble(lift(fishRun(x + 366, 1, 34), 73.22000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 379, 1, 34), 86.40000000000003), 'all'),
        ...withKibble(lift(fishRun(x + 400, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 413, 1, 34), 104.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 427, 1, 34), 105.44000000000008), 'all'),
        ...withKibble(lift(fishRun(x + 440, 1, 34), 103.1400000000001), 'all'),
        ...withKibble(lift(fishRun(x + 454, 1, 34), 97.40000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 474, 1, 34), 82.34000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 488, 1, 34), 68.00000000000009), 'all'),
        ...withKibble(lift(fishRun(x + 502, 1, 34), 50.220000000000084), 'all'),
      ],
      jumps: [j1, j2, j3, j4],
      pickups: [{ kind: 'letter', x: x + 189 }],
      partial: true,
      width: 1602,
    };
  },
  // 98 — สวนกลางวัน · ท่อน 8
  (x) => {
    const j1 = x + 130;
    const j2 = x + 431;
    const j3 = x + 732;
    return {
      obs: [propObs(j2 + HALF - 35, 'flowerGarden_Obstacle_Single_02'), propObs(j3 + JUMP_PEAK - 23, 'flowerGarden_Obstacle_Single_01'), propObs(j1 + JUMP_PEAK - 50, 'flowerGarden_Obstacle_Single_03')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 20, 4, 34), 'jelly'),
        ...fishJump(j1, 9),
        ...fishJump(j2, 9),
        ...withKibble(fishJump(j3, 9), 'cluster'),
        ...withTreat(fishRun(x + 357, 3, 34), 'jelly'),
        ...withTreat(fishRun(x + 654, 3, 34), 'jelly'),
        ...withTreat(fishRun(x + 947, 5, 34), 'jelly'),
      ],
      jumps: [j1, j2, j3],
      width: 1062.3999999999999,
    };
  },
  // 99 — สวนกลางวัน · ท่อน 9
  (x) => {
    const j1 = x + 453;
    const j2 = x + 630;
    return {
      obs: [propObs(x + 173, 'flowerGarden_Obstacle_Crouch_02')],
      pit: [{ x: x + 505, w: 992 }],
      fish: [
        ...withTreat(fishRun(x + 54, 13, 34), 'jelly'),
        ...withKibble(lift(fishRun(x + 531, 4, 34), 83), 'all'),
        ...lift(fishRun(x + 744, 4, 34), 83),
        ...withShrimp(lift(fishRun(x + 615, 4, 47), 152), 'all'),
        ...withShrimp(lift(fishRun(x + 829, 4, 47), 152), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'ledge', x: x + 511, w: 140, lift: 92 }, { kind: 'ledge', x: x + 724, w: 140, lift: 92 }],
    };
  },
  // 100 — สวนกลางวัน · ท่อน 11
  (x) => {
    const j1 = x + 130;
    const j2 = x + 431;
    const j3 = x + 732;
    return {
      obs: [crateStack(j2 + HALF - crate.w / 2, 1), groundSpike(x + 368), groundSpike(x + 672), groundSpike(x + 957), propObs(j1 + JUMP_PEAK - 35, 'flowerGarden_Obstacle_Single_02'), propObs(j3 + JUMP_PEAK - 23, 'flowerGarden_Obstacle_Single_01')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 20, 3, 34), 'jelly'),
        ...fishJump(j1, 9),
        ...fishJump(j2, 9),
        ...fishJump(j3, 9),
      ],
      jumps: [j1, j2, j3],
      hazards: [{ kind: 'bee', x: x + 701, phase: 0.000 }, { kind: 'bee', x: x + 396, phase: 0.000 }],
      pickups: [{ kind: 'nip', x: x + 40 }],
      width: 1062.3999999999999,
    };
  },
  // 101 — สวนกลางวัน · ท่อน 12
  (x) => {
    const j1 = x + 240;
    return {
      obs: [],
      pit: [{ x: j1 + HALF - 66, w: 132 }],
      fish: [
        ...withTreat(fishRun(x + -38, 9, 34), 'jelly'),
        ...withKibble(fishJump(j1, 11), 'alternate'),
        ...withTreat(fishRun(x + 453, 10, 34), 'jelly'),
      ],
      jumps: [j1],
      hazards: [{ kind: 'bee', x: x + 95, phase: 0.000 }, { kind: 'bee', x: x + 596, phase: 0.000 }],
    };
  },
  // 102 — สวนกลางวัน · ท่อน 13
  (x) => {
    const j1 = x + 230;
    return {
      obs: [groundSpike(j1 + HALF - spike.w / 2)],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 35, 7, 34), 'jelly'),
        ...fishJump(j1, 15),
        ...withTreat(fishRun(x + 453, 10, 34), 'jelly'),
      ],
      jumps: [j1],
    };
  },
  // 103 — สวนกลางวัน · ท่อน 14
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withTreat(fishRun(x + 34, 6, 34), 'jelly'),
      ...lift(fishRun(x + 264, 1, 34), 36.54000000000002),
      ...lift(fishRun(x + 285, 1, 34), 65.34000000000003),
      ...lift(fishRun(x + 298, 1, 34), 80.24000000000004),
      ...lift(fishRun(x + 319, 1, 34), 96.14000000000004),
      ...withKibble(lift(fishRun(x + 332, 1, 34), 102.44000000000005), 'all'),
      ...withKibble(lift(fishRun(x + 353, 1, 34), 105.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 373, 1, 34), 100.7000000000001), 'all'),
      ...lift(fishRun(x + 387, 1, 34), 93.2400000000001),
      ...lift(fishRun(x + 407, 1, 34), 75.60000000000008),
      ...lift(fishRun(x + 421, 1, 34), 59.54000000000008),
      ...lift(fishRun(x + 441, 1, 34), 29.000000000000057),
      ...lift(fishRun(x + 579, 1, 34), 36.54000000000002),
      ...lift(fishRun(x + 600, 1, 34), 65.34000000000003),
      ...lift(fishRun(x + 613, 1, 34), 80.24000000000004),
      ...lift(fishRun(x + 634, 1, 34), 96.14000000000004),
      ...withKibble(lift(fishRun(x + 647, 1, 34), 102.44000000000005), 'all'),
      ...withKibble(lift(fishRun(x + 668, 1, 34), 105.44000000000008), 'all'),
      ...withKibble(lift(fishRun(x + 688, 1, 34), 100.7000000000001), 'all'),
      ...lift(fishRun(x + 702, 1, 34), 93.2400000000001),
      ...lift(fishRun(x + 722, 1, 34), 75.60000000000008),
      ...lift(fishRun(x + 736, 1, 34), 59.54000000000008),
      ...lift(fishRun(x + 756, 1, 34), 29.000000000000057),
      ...withTreat(fishRun(x + 472, 3, 34), 'jelly'),
    ],
    jumps: [],
    hazards: [{ kind: 'bee', x: x + 492, phase: 0.000 }],
    pickups: [{ kind: 'letter', x: x + 234 }],
    plats: [{ kind: 'hill', x: x + 505, w: 320, h: 86 }, { kind: 'hill', x: x + 190, w: 320, h: 81 }],
  }),
  // 104 — สวนกลางวัน · ท่อน 15
  (x) => {
    const j1 = x + 481;
    const j2 = x + 704;
    return {
      obs: [],
      pit: [{ x: x + 541, w: 648 }],
      fish: [
        ...lift(fishRun(x + 132, 1, 34), 36.54000000000002),
        ...lift(fishRun(x + 153, 1, 34), 65.34000000000003),
        ...lift(fishRun(x + 173, 1, 34), 86.40000000000003),
        ...withKibble(lift(fishRun(x + 194, 1, 34), 99.72000000000006), 'all'),
        ...withKibble(lift(fishRun(x + 214, 1, 34), 105.30000000000007), 'all'),
        ...withKibble(lift(fishRun(x + 228, 1, 34), 104.72000000000008), 'all'),
        ...lift(fishRun(x + 248, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 268, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 289, 1, 34), 59.54000000000008),
        ...lift(fishRun(x + 309, 1, 34), 29.000000000000057),
        ...withTreat(fishRun(x + 28, 3, 34), 'jelly'),
        ...withTreat(fishRun(x + 353, 5, 34), 'jelly'),
        ...withKibble(lift(fishRun(x + 554, 6, 34), 53), 'alternate'),
        ...withKibble(lift(fishRun(x + 801, 4, 34), 114), 'alternate'),
        ...withShrimp(lift(fishRun(x + 554, 3, 56), 91), 'all'),
        ...withShrimp(lift(fishRun(x + 798, 2, 56), 152), 'all'),
      ],
      jumps: [j1, j2],
      plats: [{ kind: 'hill', x: x + 59, w: 320, h: 87 }, { kind: 'ledge', x: x + 755, w: 171, lift: 116 }, { kind: 'ledge', x: x + 534, w: 206, lift: 64 }],
    };
  },
  // 105 — สวนกลางวัน · ท่อน 16
  (x) => {
    const j1 = x + 180;
    const j2 = x + 644;
    const j3 = j2 + DOUBLE_AT * SPEED.run;
    const j4 = x + 988;
    return {
      obs: [propObs(j2 + DBL_PEAK - 30, 'flowerGarden_Obstacle_Double_01')],
      pit: [],
      fish: [
        ...withKibble(lift(fishRun(x + 249, 6, 34), 53), 'alternate'),
        ...withShrimp(lift(fishRun(x + 303, 3, 56), 93), 'all'),
        ...withTreat(fishRunTo(x + 484, j2), 'jelly'),
        ...fishDouble(j2, 11),
        ...withTreat(fishRun(x + 973, 5, 34), 'jelly'),
      ],
      jumps: [j1, j2, j3, j4],
      pickups: [{ kind: 'magnet', x: x + 1055 }],
      plats: [{ kind: 'ledge', x: x + 176, w: 259, lift: 62 }],
      width: 971.5999999999999,
    };
  },
  // 106 — สวนกลางวัน · ท่อน 17
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withShrimp(fishRun(x + 189, 28, 43), 'all'),
      ...withKibble(lift(fishRun(x + 239, 28, 43), 44), 'all'),
      ...lift(fishRun(x + 187, 28, 43), 93),
      ...withShrimp(lift(fishRun(x + 242, 28, 43), 143), 'all'),
    ],
    jumps: [],
    width: 1368,
  }),
  // 107 — สวนกลางวัน · ท่อน 18
  (x) => {
    const j1 = x + 180;
    const j2 = x + 501;
    return {
      obs: [propObs(j1 + HALF - 35, 'flowerGarden_Obstacle_Single_02')],
      pit: [{ x: j2 + HALF - 60, w: 120 }],
      fish: [
        ...withTreat(fishRun(x + 47, 5, 34), 'jelly'),
        ...fishJump(j1, 10),
        ...fishJump(j2, 10),
        ...withTreat(fishRun(x + 397, 4, 34), 'jelly'),
      ],
      jumps: [j1, j2],
      pickups: [{ kind: 'letter', x: x + 96 }],
      width: 971.5999999999999,
    };
  },
  // 108 — สวนกลางวัน · ท่อน 19
  (x) => {
    const j1 = x + 297;
    const j2 = x + 551;
    return {
      obs: [propObs(x + -172, 'flowerGarden_Obstacle_Crouch_03'), propObs(x + 40, 'flowerGarden_Obstacle_Crouch_02')],
      pit: [{ x: x + 347, w: 116 }, { x: j2 + HALF - 58, w: 116 }],
      fish: [
        ...withTreat(fishRun(x + -259, 8, 34), 'jelly'),
        ...lift(fishRun(x + 319, 1, 34), 36.54000000000002),
        ...lift(fishRun(x + 340, 1, 34), 65.34000000000003),
        ...lift(fishRun(x + 360, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 381, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 401, 1, 34), 105.30000000000007),
        ...lift(fishRun(x + 415, 1, 34), 104.72000000000008),
        ...lift(fishRun(x + 435, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 455, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 476, 1, 34), 59.54000000000008),
        ...lift(fishRun(x + 496, 1, 34), 29.000000000000057),
        ...lift(fishRun(x + 564, 1, 34), 36.54000000000002),
        ...lift(fishRun(x + 585, 1, 34), 65.34000000000003),
        ...lift(fishRun(x + 605, 1, 34), 86.40000000000003),
        ...lift(fishRun(x + 626, 1, 34), 99.72000000000006),
        ...lift(fishRun(x + 646, 1, 34), 105.30000000000007),
        ...lift(fishRun(x + 660, 1, 34), 104.72000000000008),
        ...lift(fishRun(x + 680, 1, 34), 97.40000000000009),
        ...lift(fishRun(x + 700, 1, 34), 82.34000000000009),
        ...lift(fishRun(x + 721, 1, 34), 59.54000000000008),
        ...lift(fishRun(x + 741, 1, 34), 29.000000000000057),
        ...withTreat(fishRun(x + 6, 10, 34), 'jelly'),
        ...withTreat(fishRun(x + 529, 1, 34), 'crystal', 'top'),
      ],
      jumps: [j1, j2],
    };
  },
  // 109 — สวนกลางวัน · ท่อน 20
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withTreat(fishRun(x + -3, 21, 34), 'jelly'),
      ...withKibble(lift(fishRun(x + 723, 2, 120), 150), 'cluster'),
      ...withKibble(lift(fishRun(x + 903, 2, 30), 150), 'cluster'),
      ...withKibble(lift(fishRun(x + 1053, 2, 30), 150), 'cluster'),
      ...withKibble(lift(fishRun(x + 1173, 4, 30), 150), 'all'),
      ...withKibble(lift(fishRun(x + 723, 2, 120), 120), 'cluster'),
      ...withKibble(lift(fishRun(x + 933, 2, 180), 120), 'cluster'),
      ...withKibble(lift(fishRun(x + 1173, 1, 34), 120), 'all'),
      ...withKibble(lift(fishRun(x + 723, 2, 30), 90), 'cluster'),
      ...withKibble(lift(fishRun(x + 843, 2, 90), 90), 'cluster'),
      ...withKibble(lift(fishRun(x + 993, 2, 180), 90), 'cluster'),
      ...withKibble(lift(fishRun(x + 723, 3, 60), 60), 'cluster'),
      ...withKibble(lift(fishRun(x + 933, 2, 60), 60), 'cluster'),
      ...withKibble(lift(fishRun(x + 1173, 1, 34), 60), 'all'),
      ...withKibble(lift(fishRun(x + 723, 2, 90), 30), 'cluster'),
      ...withKibble(lift(fishRun(x + 843, 2, 90), 30), 'cluster'),
      ...withKibble(lift(fishRun(x + 1113, 2, 60), 30), 'cluster'),
      ...withKibble(fishRun(x + 723, 2, 120), 'cluster'),
      ...withKibble(fishRun(x + 903, 2, 30), 'cluster'),
      ...withKibble(fishRun(x + 1023, 3, 30), 'cluster'),
      ...withKibble(fishRun(x + 1173, 4, 30), 'all'),
      ...withKibble(lift(fishRun(x + 963, 1, 34), 150), 'all'),
      ...withKibble(fishRun(x + 963, 1, 34), 'all'),
      ...withKibble(lift(fishRun(x + 1023, 1, 34), 150), 'all'),
      ...withKibble(lift(fishRun(x + 993, 1, 34), 120), 'all'),
      ...withKibble(lift(fishRun(x + 993, 1, 34), 30), 'all'),
      ...withKibble(lift(fishRun(x + 1203, 3, 30), 60), 'cluster'),
      ...withTreat(fishRun(x + 1312, 6, 34), 'jelly'),
      ...withShrimp(lift(fishRun(x + 653, 1, 34), 76), 'all'),
      ...withShrimp(lift(fishRun(x + 1134, 1, 34), 221), 'all'),
      ...withShrimp(lift(fishRun(x + 1368, 1, 34), 76), 'all'),
      ...withShrimp(lift(fishRun(x + 835, 1, 34), 222), 'all'),
    ],
    jumps: [],
    width: 1368,
  }),
  // 110 — ถ้ำคริสตัล · ท่อน 1
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withTreat(lift(fishWave(x + 368, 12, 34, 3), -4), 'jelly'),
      ...withKibble(lift(fishWave(x + 353, 12, 34, 3), -7), 'all'),
      ...withKibble(lift(fishWave(x + 787, 12, 34, 3), -7), 'all'),
      ...withShrimp(lift(fishRun(x + 720, 3, 34), 20)),
    ],
    jumps: [],
  }),
  // 111 — ถ้ำคริสตัล · ท่อน 2
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withTreat(lift(fishWave(x + 9, 12, 34, 3), -6), 'jelly'),
      ...withTreat(lift(fishWave(x + 443, 12, 34, 3), -5), 'jelly'),
      ...withKibble(lift(fishWave(x + 425, 12, 34, 3), -6), 'all'),
      ...withShrimp(lift(fishRun(x + 411, 1, 34), 18)),
    ],
    jumps: [],
  }),
  // 112 — ถ้ำคริสตัล · ท่อน 3
  (x) => {
    const j1 = x + -14;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withTreat(lift(fishRun(x + 323, 1, 34), 67), 'crystal', 'top'),
        ...withShrimp(lift(fishJump(x + 215, 11), 41), 'all'),
        ...lift(fishJump(x + 368, 11), -42),
        ...lift(fishJump(x + 75, 11), -40),
        ...withTreat(lift(fishRun(x + 180, 1, 34), 9), 'crystal', 'top'),
        ...withTreat(lift(fishRun(x + 474, 1, 34), 11), 'crystal', 'top'),
        ...withTreat(lift(fishRun(x + 441, 1, 34), 105), 'jelly'),
        ...withTreat(lift(fishRun(x + 322, 1, 34), 192), 'jelly'),
        ...withTreat(lift(fishRun(x + 194, 1, 34), 105), 'jelly'),
        ...withTreat(lift(fishRun(x + 398, 1, 34), 168), 'jelly'),
        ...withTreat(lift(fishRun(x + 229, 1, 34), 163), 'jelly'),
      ],
      jumps: [j1],
      pickups: [{ kind: 'letter', x: x + 324 }, { kind: 'can', x: x + 62 }],
    };
  },
  // 113 — ถ้ำคริสตัล · ท่อน 4
  (x) => ({
    obs: [],
    pit: [],
    fish: [
      ...withKibble(lift(fishWave(x + -151, 12, 34, 3), -2), 'all'),
      ...withTreat(lift(fishWave(x + -135, 12, 34, 3), -1), 'jelly'),
      ...withTreat(lift(fishWave(x + 270, 12, 34, 3), -3), 'jelly'),
      ...withKibble(lift(fishWave(x + 286, 12, 34, 3), -3), 'all'),
      ...withShrimp(lift(fishRun(x + 254, 1, 34), 19)),
      ...withTreat(lift(fishWave(x + 686, 12, 34, 3), -2), 'jelly'),
      ...withKibble(lift(fishWave(x + 702, 12, 34, 3), -2), 'all'),
      ...withShrimp(lift(fishRun(x + 672, 1, 34), 18)),
      ...withTreat(fishRun(x + 1110, 9, 34), 'jelly'),
      ...withTreat(lift(fishRun(x + 1416, 1, 34), 12), 'jelly'),
      ...withTreat(lift(fishRun(x + 1445, 1, 34), 29), 'jelly'),
      ...withTreat(lift(fishRun(x + 1477, 1, 34), 53), 'jelly'),
      ...withTreat(lift(fishRun(x + 1511, 1, 34), 73), 'jelly'),
      ...withTreat(lift(fishRun(x + 1544, 1, 34), 92), 'jelly'),
      ...withTreat(lift(fishRun(x + 1575, 1, 34), 114), 'jelly'),
    ],
    jumps: [],
    partial: true,
    width: 1602,
  }),
  // 114 — ถ้ำคริสตัล · ท่อน 5
  (x) => {
    const j1 = x + 778;
    const j2 = x + 1201;
    const j3 = x + 1602;
    const j4 = x + 2016;
    return {
      obs: [propObs(x + 19, 'crystalCave_Obstacle_Single_01'), propObs(x + 58, 'crystalCave_Obstacle_Single_02'), propObs(x + 128, 'crystalCave_Obstacle_Double_03'), propObs(x + 167, 'crystalCave_Obstacle_Double_02'), propObs(x + -20, 'crystalCave_Obstacle_Single_01'), propObs(x + -61, 'crystalCave_Obstacle_Single_02'), propObs(x + -107, 'crystalCave_Obstacle_Single_01'), propObs(x + 245, 'crystalCave_Obstacle_Single_02'), propObs(x + 410, 'crystalCave_Obstacle_Double_03'), propObs(x + 511, 'crystalCave_Obstacle_Double_03'), propObs(x + 446, 'crystalCave_Obstacle_Single_02'), propObs(x + 312, 'crystalCave_Obstacle_Single_03'), propObs(x + 549, 'crystalCave_Obstacle_Single_01'), propObs(x + 587, 'crystalCave_Obstacle_Single_01'), propObs(x + 621, 'crystalCave_Obstacle_Single_01'), propObs(x + 657, 'crystalCave_Obstacle_Single_02'), propObs(x + 721, 'crystalCave_Obstacle_Single_03'), propObs(x + 820, 'crystalCave_Obstacle_Single_01'), crateStack(x + 873, 1), groundSpike(x + 910), groundSpike(x + 929), groundSpike(x + 948), propObs(x + 968, 'crystalCave_Obstacle_Single_02'), propObs(x + 1039, 'crystalCave_Obstacle_Single_01')],
      pit: [{ x: x + 1093, w: 1124 }],
      fish: [
        ...withTreat(lift(fishRun(x + 8, 1, 34), 128), 'jelly'),
        ...withTreat(lift(fishRun(x + 45, 1, 34), 137), 'jelly'),
        ...withTreat(lift(fishRun(x + 79, 21, 34), 139), 'jelly'),
        ...lift(fishJump(x + 771, 11), 112),
        ...withTreat(lift(fishRun(x + 998, 6, 34), 136), 'jelly'),
        ...lift(fishJump(x + 1185, 11), 107),
        ...withTreat(lift(fishRun(x + 1414, 6, 34), 136), 'jelly'),
        ...lift(fishJump(x + 1597, 11), 106),
        ...withTreat(lift(fishRun(x + 1828, 6, 34), 138), 'jelly'),
        ...lift(fishJump(x + 2013, 11), 101),
      ],
      jumps: [j1, j2, j3, j4],
      fallers: [{ x: x + 43, warn: 45 }, { x: x + 268, warn: 45 }, { x: x + 488, warn: 45 }, { x: x + 747, warn: 45 }, { x: x + 165, warn: 45 }, { x: x + 373, warn: 45 }, { x: x + 619, warn: 45 }],
      plats: [{ kind: 'hill', x: x + -257, w: 1350, h: 140 }, { kind: 'ledge', x: x + 951, w: 261, lift: 135 }, { kind: 'ledge', x: x + 1360, w: 270, lift: 135 }, { kind: 'ledge', x: x + 1774, w: 261, lift: 136 }],
      width: 2000,
    };
  },
  // 115 — ถ้ำคริสตัล · ท่อน 6
  (x) => ({
    obs: [propObs(x + 360, 'crystalCave_Obstacle_Crouch_02'), propObs(x + 617, 'crystalCave_Obstacle_Crouch_02')],
    pit: [],
    fish: [...withTreat(fishRun(x + 256, 16, 34), 'jelly'), ...withTreat(lift(fishRun(x + 558, 1, 34), 39), 'crystal', 'top')],
    jumps: [],
    pickups: [{ kind: 'shield', x: x + 232 }],
  }),
  // 116 — ถ้ำคริสตัล · ท่อน 7
  (x) => {
    const j1 = x + 1127;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    return {
      obs: [propObs(x + 114, 'crystalCave_Obstacle_Crouch_02'), propObs(x + 378, 'crystalCave_Obstacle_Crouch_02'), propObs(x + 647, 'crystalCave_Obstacle_Crouch_02')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 44, 27, 34), 'jelly'),
        ...withTreat(lift(fishRun(x + 58, 1, 34), 39), 'crystal', 'top'),
        ...withTreat(lift(fishRun(x + 313, 1, 34), 40), 'crystal', 'top'),
        ...withTreat(lift(fishRun(x + 584, 1, 34), 41), 'crystal', 'top'),
        ...fishRunTo(x + 967, j1),
        ...fishDouble(j1, 11),
        ...fishRun(x + 1456, 5, 34),
      ],
      jumps: [j1, j2],
      width: 971.5999999999999,
    };
  },
  // 117 — ถ้ำคริสตัล · ท่อน 8
  (x) => {
    const j1 = x + 629;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    return {
      obs: [propObs(x + 277, 'crystalCave_Obstacle_Double_02'), propObs(j1 + DBL_PEAK - 22, 'crystalCave_Obstacle_Double_03')],
      pit: [],
      fish: [...withKibble(fishDouble(j1, 11), 'alternate')],
      jumps: [j1, j2],
      fallers: [{ x: j1 + DBL_PEAK - FALLER.w / 2, warn: 45 }, { x: x + 316, warn: 45 }],
    };
  },
  // 118 — ถ้ำคริสตัล · ท่อน 9
  (x) => {
    const j1 = x + 325;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    return {
      obs: [propObs(j1 + DBL_PEAK - 30, 'crystalCave_Obstacle_Double_01')],
      pit: [],
      fish: [
        ...withKibble(fishRunTo(x + 188, j1), 'alternate'),
        ...withKibble(fishDouble(j1, 11), 'alternate'),
        ...withTreat(fishRun(x + 654, 5, 34), 'jelly'),
      ],
      jumps: [j1, j2],
      fallers: [{ x: j1 + DBL_PEAK - FALLER.w / 2, warn: 45 }],
    };
  },
  // 119 — ถ้ำคริสตัล · ท่อน 10
  (x) => ({
    obs: [propObs(x + 276, 'crystalCave_Obstacle_Crouch_03'), propObs(x + 492, 'crystalCave_Obstacle_Crouch_01'), propObs(x + 805, 'crystalCave_Obstacle_Crouch_01'), propObs(x + 592, 'crystalCave_Obstacle_Crouch_03'), propObs(x + 905, 'crystalCave_Obstacle_Crouch_03'), propObs(x + 1118, 'crystalCave_Obstacle_Crouch_01'), propObs(x + 1220, 'crystalCave_Obstacle_Crouch_03')],
    pit: [],
    fish: [
      ...withTreat(fishRun(x + 58, 13, 34), 'jelly'),
      ...withTreat(fishRun(x + 508, 1, 34), 'crystal', 'top'),
      ...withTreat(fishRun(x + 557, 8, 34), 'jelly'),
      ...withTreat(fishRun(x + 835, 1, 34), 'crystal', 'top'),
      ...withTreat(fishRun(x + 879, 8, 34), 'jelly'),
      ...withTreat(fishRun(x + 1160, 1, 34), 'crystal', 'top'),
      ...withTreat(fishRun(x + 1206, 8, 34), 'jelly'),
    ],
    jumps: [],
    width: 1280,
  }),
  // 120 — ถ้ำคริสตัล · ท่อน 11
  (x) => {
    const j1 = x + 235;
    const j2 = x + 869;
    const j3 = x + 1149;
    return {
      obs: [],
      pit: [],
      fish: [...withKibble(fishDots(x + 407, [[30,150],[60,150],[90,150],[180,150],[210,150],[240,150],[270,150],[330,150],[450,150],[510,150],[540,150],[570,150],[120,120],[180,120],[300,120],[510,120],[0,90],[180,90],[300,90],[360,90],[390,90],[420,90],[510,90],[0,60],[180,60],[210,60],[240,60],[270,60],[390,60],[120,30],[180,30],[270,30],[390,30],[510,30],[600,30],[30,0],[60,0],[90,0],[180,0],[270,0],[300,0],[390,0],[510,0],[540,0],[570,0],[600,0],[0,120],[0,30],[600,150],[540,90],[570,90],[600,90],[600,60],[330,120],[450,120]]), 'alternate'), ...withKibble(fishDots(x + 1057, [[0,150],[30,150],[60,150],[90,150],[120,150],[210,150],[330,150],[60,120],[180,120],[330,120],[60,90],[330,90],[60,60],[180,60],[210,60],[240,60],[330,60],[60,30],[150,30],[270,30],[330,30],[60,0],[150,0],[270,0],[330,0],[360,0],[390,0],[420,0],[150,90],[150,60],[240,120],[270,90],[270,60]]), 'alternate')],
      jumps: [j1, j2, j3],
      pickups: [{ kind: 'magnet', x: x + 302 }],
      partial: true,
      width: 1602,
    };
  },
  // 121 — ถ้ำคริสตัล · ท่อน 12
  (x) => {
    const j1 = x + 461;
    return {
      obs: [],
      pit: [],
      fish: [...withTreat(fishRun(x + -86, 11, 34), 'jelly'), ...withKibble(fishDots(x + 304, [[0,150],[270,150],[300,150],[330,150],[360,150],[450,150],[630,150],[0,120],[390,120],[450,120],[630,120],[240,90],[390,90],[450,90],[630,90],[240,60],[390,60],[450,60],[390,30],[600,30],[270,0],[300,0],[330,0],[360,0],[0,90],[0,60],[0,30],[0,0],[30,30],[60,60],[90,90],[120,60],[150,30],[180,0],[180,30],[180,60],[180,90],[180,120],[180,150],[240,120],[240,30],[450,30],[450,0],[480,30],[510,60],[540,90],[570,60],[630,0],[630,30],[630,60]]), 'alternate')],
      jumps: [j1],
      pickups: [{ kind: 'nip', x: x + 620 }],
    };
  },
  // 122 — ถ้ำคริสตัล · ท่อน 13
  (x) => {
    const j1 = x + 653;
    return {
      obs: [propObs(j1 + HALF - 35, 'crystalCave_Obstacle_Single_02')],
      pit: [],
      fish: [
        ...withKibble(fishJump(j1, 11), 'alternate'),
        ...withTreat(fishRun(x + 324, 10, 34), 'jelly'),
        ...withShrimp(fishDots(x + 237, [[0,120],[0,90],[0,60],[0,0],[0,150],[30,150],[30,120],[30,90],[30,60],[30,0]]), 'all'),
      ],
      jumps: [j1],
    };
  },
  // 123 — ถ้ำคริสตัล · ท่อน 14
  (x) => {
    const j1 = x + 298;
    return {
      obs: [propObs(j1 + JUMP_PEAK - 50, 'crystalCave_Obstacle_Single_03')],
      pit: [],
      fish: [...withTreat(fishRun(x + 131, 5, 34), 'jelly'), ...withKibble(fishJump(j1, 11), 'alternate')],
      jumps: [j1],
    };
  },
  // 124 — ถ้ำคริสตัล · ท่อน 15
  (x) => {
    const j1 = x + -77;
    return {
      obs: [propObs(j1 + HALF - 23, 'crystalCave_Obstacle_Single_01'), propObs(x + 351, 'crystalCave_Obstacle_Single_02')],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + -230, 5, 34), 'jelly'),
        ...fishJump(j1, 10),
        ...withTreat(fishRun(x + 139, 5, 34), 'jelly'),
        ...lift(fishJump(x + 282, 10), -11),
        ...withTreat(fishRun(x + 510, 18, 34), 'jelly'),
      ],
      jumps: [j1],
      fallers: [{ x: j1 + HALF - FALLER.w / 2, warn: 45 }],
      width: 1090.8,
    };
  },
  // 125 — ถ้ำคริสตัล · ท่อน 16
  (x) => {
    const j1 = x + 1;
    const j2 = j1 + DOUBLE_AT * SPEED.run;
    const j3 = x + 572;
    const j4 = j3 + DOUBLE_AT * SPEED.run;
    return {
      obs: [],
      pit: [{ x: x + 600, w: 256 }, { x: x + 88, w: 256 }],
      fish: [
        ...fishDouble(x + -6, 11),
        ...withTreat(fishRun(x + 309, 9, 34), 'jelly'),
        ...lift(fishDouble(x + 565, 11), 1),
        ...withTreat(fishRun(x + 870, 20, 34), 'jelly'),
      ],
      jumps: [j1, j2, j3, j4],
      width: 1368,
    };
  },
  // 126 — ถ้ำคริสตัล · ท่อน 17
  (x) => {
    const j1 = x + 189;
    return {
      obs: [],
      pit: [],
      fish: [
        ...withTreat(fishRun(x + 325, 5, 34), 'jelly'),
        ...fishRun(x + 505, 5, 34),
        ...withKibble(fishRun(x + 685, 4, 34), 'all'),
        ...withShrimp(fishRun(x + 835, 11, 34)),
        ...withTreat(lift(fishRun(x + 325, 5, 34), 26), 'jelly'),
        ...lift(fishRun(x + 505, 5, 34), 26),
        ...withKibble(lift(fishRun(x + 685, 4, 34), 26), 'all'),
        ...withShrimp(lift(fishRun(x + 835, 11, 34), 26)),
        ...withTreat(lift(fishRun(x + 326, 5, 34), 53), 'jelly'),
        ...lift(fishRun(x + 506, 5, 34), 53),
        ...withKibble(lift(fishRun(x + 686, 4, 34), 53), 'all'),
        ...withShrimp(lift(fishRun(x + 836, 11, 34), 53)),
        ...withKibble(lift(fishWave(x + 330, 26, 34, 3), 90), 'alternate'),
        ...withTreat(lift(fishWave(x + 363, 25, 34, 3), 140), 'jelly'),
        ...withTreat(lift(fishWave(x + 316, 15, 65, 3), 207), 'crystal'),
      ],
      jumps: [j1],
      pickups: [{ kind: 'magnet', x: x + 249 }],
      width: 990,
    };
  },
  // 127 — ถ้ำคริสตัล · ท่อน 18
  (x) => {
    const j1 = x + 24;
    const j2 = x + 445;
    return {
      obs: [],
      pit: [{ x: x + 509 + 24, w: 332 }],
      fish: [
        ...withTreat(fishRun(x + 221, 7, 34), 'jelly'),
        ...lift(fishWave(x + 528, 11, 34, 3), 83),
        ...withTreat(fishRun(x + 922, 5, 34), 'jelly'),
      ],
      jumps: [j1, j2],
      fallers: [{ x: x + 679, warn: 45 }],
      plats: [{ kind: 'ledge', x: x + 509, w: 380, lift: 90 }],
      width: 1090.8,
    };
  },
  // 128 — ถ้ำคริสตัล · ท่อน 19
  (x) => {
    const j1 = x + 772;
    const j2 = x + 1052;
    return {
      obs: [propObs(x + -11, 'crystalCave_Obstacle_Crouch_02'), propObs(x + 453, 'crystalCave_Obstacle_Crouch_02')],
      pit: [],
      fish: [
        ...withTreat(lift(fishRun(x + 171, 5, 61), 68), 'crystal'),
        ...withTreat(fishRun(x + 9, 22, 34), 'jelly'),
        ...withShrimp(fishDots(x + 964, [[30,150],[60,150],[90,150],[120,150],[240,150],[270,150],[300,150],[420,150],[450,150],[480,150],[120,120],[210,120],[330,120],[0,90],[210,90],[330,90],[390,90],[720,90],[0,60],[90,60],[120,60],[210,60],[330,60],[390,60],[720,60],[210,30],[330,30],[30,0],[60,0],[90,0],[120,0],[240,0],[270,0],[300,0],[420,0],[450,0],[480,0],[0,120],[0,30],[0,0],[120,30],[60,60],[390,120],[390,30],[510,120],[510,90],[510,60],[510,30],[570,150],[570,90],[570,120],[570,60],[570,30],[570,0],[600,150],[630,150],[660,120],[660,90],[660,60],[660,30],[630,0],[600,0]]), 'all'),
        ...withShrimp(lift(fishDots(x + 1683, [[0,150],[30,150],[60,150],[90,150],[150,150],[270,150],[330,150],[360,150],[390,150],[420,150],[0,120],[90,120],[150,120],[330,120],[90,90],[210,90],[330,90],[90,60],[210,60],[330,60],[0,30],[90,30],[210,30],[330,30],[0,0],[30,0],[60,0],[90,0],[210,0],[330,0],[360,0],[390,0],[420,0],[30,60],[60,60],[180,90],[240,90],[270,120],[360,60],[390,60],[420,60]]), 5), 'all'),
      ],
      jumps: [j1, j2],
      pickups: [{ kind: 'can', x: x + 836 }],
      partial: true,
      width: 1602,
    };
  },
  // 129 — ถ้ำคริสตัล · ท่อน 20
  (x) => ({
    obs: [],
    pit: [],
    fish: [...withTreat(fishRun(x + 651, 14, 34), 'jelly')],
    jumps: [],
    pickups: [{ kind: 'letter', x: x + 595 }],
    width: 990,
  }),
  // ── ด่าน "ทุ่งกล้วยแห่งความสุข" (ผจญภัยรายสัปดาห์ ด่าน 1 · ความยาก 1/5) — เรียงตาม route ใน WEEKLY_STAGES ──
  // ช่วง A สอนทีละท่า: วิ่งเก็บ → กระโดด → ขึ้นเนิน → หมอบ · ของขวางห่างกันอย่างน้อยหนึ่งจังหวะเต็ม
  // 130 — ทุ่งกล้วย A1 · วิ่งเก็บเฉย ๆ
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 40, 6), ...airRow(x + 500, 6, true)],
    jumps: [], width: 960,
  }),
  // 131 — ทุ่งกล้วย A2 · เปลือกกล้วยลูกแรก
  (x) => {
    const j = x + 330;
    return {
      obs: [propObs(j + HALF - 23, 'bananaField_Obstacle_Single_01')], pit: [],
      fish: [...airTo(x + 60, j), ...airHop(j), ...airRow(j + JUMP_SPAN + 40, 4)],
      jumps: [j], width: 940,
    };
  },
  // 132 — ทุ่งกล้วย A3 · เนินหญ้า เดินขึ้นได้เลย
  (x) => {
    const hill = { kind: 'hill', x: x + 240, w: 420, h: 72 };
    return {
      obs: [], pit: [], plats: [hill],
      fish: [...airRow(x + 60, 3), ...airOn(hill), ...airRow(x + 720, 4)],
      jumps: [], width: 1040,
    };
  },
  // 133 — ทุ่งกล้วย A4 · ตอไม้เล็ก แล้วทางวิ่งยาว
  (x) => {
    const j = x + 260;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2)], pit: [],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airRow(j + JUMP_SPAN + 60, 6, true)],
      jumps: [j], width: 1040,
    };
  },
  // 134 — ทุ่งกล้วย A5 · หมอบครั้งแรก ทางเข้าคานโล่งยาวให้เห็นก่อน
  (x) => ({
    obs: [lowBar(x + 470)], pit: [],
    fish: [...airTo(x + 60, x + 400), ...airLow(x + 550), ...airRow(x + 720, 4)],
    jumps: [], width: 1020,
  }),
  // 135 — ทุ่งกล้วย A6 · ลังกล้วยหนึ่งใบ
  (x) => {
    const j = x + 280;
    return {
      obs: [crateStack(j + HALF - crate.w / 2, 1)], pit: [],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airRow(j + JUMP_SPAN + 40, 4)],
      jumps: [j], width: 960,
    };
  },
  // 136 — ทุ่งกล้วย A7 · เปลือกกล้วยสองชิ้น คนละจังหวะ
  (x) => {
    const j1 = x + 240, j2 = j1 + JUMP_SPAN + 330;
    return {
      obs: [propObs(j1 + HALF - 23, 'bananaField_Obstacle_Single_01'), propObs(j2 + HALF - 23, 'bananaField_Obstacle_Single_01')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...airHop(j2)],
      jumps: [j1, j2], width: 1240,
    };
  },
  // 137 — ทุ่งกล้วย A8 · โค้งเม็ดอาหาร ปิดช่วงทุ่งโล่ง
  (x) => {
    const j = x + 300;
    return {
      obs: [], pit: [],
      fish: [...airTo(x + 40, j), ...withKibble(airHop(j), 'all'), ...airRow(j + JUMP_SPAN + 30, 6)],
      jumps: [j], width: 960,
    };
  },
  // ช่วง B สวนกล้วย: ต่อสองท่า แต่เว้นที่ตั้งหลักทุกครั้ง + แท่นลอย
  // 138 — สวนกล้วย B1 · ทางโล่ง ดาวแห่งความหวังดวงแรกร่วงลงมาให้เก็บ (ตำแหน่งดาวอยู่ใน weekly-boss.js)
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 5), ...airRow(x + 720, 5)],
    jumps: [], width: 1080,
  }),
  // 139 — สวนกล้วย B2 · แท่นลอยสองแผ่น (ไม่ขึ้นก็วิ่งลอดได้)
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 260, lift: 84 }, b = { kind: 'ledge', x: x + 730, w: 260, lift: 84 };
    return {
      obs: [], pit: [], plats: [a, b],
      fish: [...airTo(x + 40, j), ...airOn(a), ...airOn(b), ...airRow(x + 1080, 4)],
      jumps: [j], width: 1380,
    };
  },
  // 140 — สวนกล้วย B3 · ลัง → พัก → ลัง
  (x) => {
    const j1 = x + 220, j2 = j1 + JUMP_SPAN + 260;
    return {
      obs: [crateStack(j1 + HALF - crate.w / 2, 1), crateStack(j2 + HALF - crate.w / 2, 1)], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withKibble(airHop(j2), 'cluster')],
      jumps: [j1, j2], width: 1180,
    };
  },
  // 141 — สวนกล้วย B4 · หมอบแล้วค่อยกระโดด
  (x) => {
    const barX = x + 280, j = barX + bar.w + 260;
    return {
      obs: [lowBar(barX), groundSpike(j + HALF - spike.w / 2)], pit: [],
      fish: [...airTo(x + 40, x + 230), ...airLow(barX + 82), ...airTo(barX + bar.w + 50, j), ...airHop(j)],
      jumps: [j], width: 1220,
    };
  },
  // 142 — สวนกล้วย B5 · ตอไม้ใหญ่ กระโดดสองชั้น กุ้งทองบนยอดโค้ง
  (x) => {
    const j = x + 280;
    return {
      obs: [propObs(j + DBL_PEAK - 55, 'bananaField_Obstacle_Single_02')], pit: [],
      fish: [...airTo(x + 40, j), ...withShrimp(airSky(j)), ...airRow(j + DBL_SPAN + 50, 6, true)],
      jumps: [j], width: 1160,
    };
  },
  // 143 — สวนกล้วย B6 · เนินต่อเนิน
  (x) => {
    const a = { kind: 'hill', x: x + 160, w: 360, h: 62 }, b = { kind: 'hill', x: x + 560, w: 420, h: 84 };
    return {
      obs: [], pit: [], plats: [a, b],
      fish: [...airOn(a), ...withTreat(airOn(b), 'jelly'), ...airRow(x + 1030, 3)],
      jumps: [], width: 1260,
    };
  },
  // 144 — สวนกล้วย B7 · เปลือกกล้วย → ลัง → ตอไม้ จังหวะเท่ากันทั้งสาม
  (x) => {
    const step = JUMP_SPAN + 250, js = [x + 200, x + 200 + step, x + 200 + step * 2];
    return {
      obs: [propObs(js[0] + HALF - 23, 'bananaField_Obstacle_Single_01'), crateStack(js[1] + HALF - crate.w / 2, 1), groundSpike(js[2] + HALF - spike.w / 2)], pit: [],
      fish: [...airTo(x + 40, js[0]), ...js.flatMap((j, i) => [...airHop(j), ...(i < 2 ? airTo(j + JUMP_SPAN + 40, js[i + 1]) : [])])],
      jumps: js, width: 1660,
    };
  },
  // 145 — สวนกล้วย B8 · แท่นลอยเหนือตอไม้ เลือกได้ว่าจะขึ้นบนหรือกระโดดล่าง
  (x) => {
    const j = x + 220, p = { kind: 'ledge', x: x + 330, w: 420, lift: 88 }, j2 = x + 930;
    return {
      obs: [propObs(j2 + DBL_PEAK - 55, 'bananaField_Obstacle_Single_02')], pit: [], plats: [p],
      fish: [...airTo(x + 40, j), ...withTreat(airOn(p), 'jelly'), ...airSky(j2)],
      jumps: [j, j2], width: 1520,
    };
  },
  // 146 — สวนกล้วย B9 · หมอบสองครั้ง ห่างกันพอให้ลุก
  (x) => ({
    obs: [lowBar(x + 260), lowBar(x + 760)], pit: [],
    fish: [...airRow(x + 40, 3), ...airLow(x + 342), ...airRow(x + 500, 4), ...airLow(x + 842)],
    jumps: [], width: 1160,
  }),
  // ช่วง C ลานต้นกล้วยปริศนา: ทางเข้า → ลานโล่ง (มินิเกม) → วิ่งต่อจนจบ
  // 147 — ลานกล้วย C1 · ทางเข้าลาน
  (x) => {
    const j = x + 320;
    return {
      obs: [groundSpike(j + HALF - spike.w / 2)], pit: [],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airRow(j + JUMP_SPAN + 60, 6, true)],
      jumps: [j], width: 1100,
    };
  },
  // 148 — ลานกล้วย C2 · ลานโล่ง ห้ามวางอะไรเลย (ดาวร่วงลงตรงนี้ · ที่ของมินิเกมต้นกล้วย)
  (x) => ({ obs: [], pit: [], fish: [], jumps: [], width: 1300 }),
  // 149 — ลานกล้วย C3 · ลังแล้วหมอบ
  (x) => {
    const j = x + 240, barX = j + JUMP_SPAN + 300;
    return {
      obs: [crateStack(j + HALF - crate.w / 2, 1), lowBar(barX)], pit: [],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airTo(j + JUMP_SPAN + 40, barX - 50), ...airLow(barX + 82), ...airRow(barX + bar.w + 50, 3)],
      jumps: [j], width: 1240,
    };
  },
  // 150 — ลานกล้วย C4 · เนินสูงแล้วแท่นลอย
  (x) => {
    const h = { kind: 'hill', x: x + 140, w: 420, h: 84 }, p = { kind: 'ledge', x: x + 760, w: 300, lift: 88 }, j = x + 650;
    return {
      obs: [], pit: [], plats: [h, p],
      fish: [...airOn(h), ...withKibble(airOn(p), 'alternate')],
      jumps: [j], width: 1240,
    };
  },
  // 151 — ลานกล้วย C5 · เปลือกกล้วย ตอไม้ใหญ่ แล้ววิ่งเข้าเส้นชัย
  (x) => {
    const j1 = x + 220, j2 = j1 + JUMP_SPAN + 280;
    return {
      obs: [propObs(j1 + HALF - 23, 'bananaField_Obstacle_Single_01'), propObs(j2 + DBL_PEAK - 55, 'bananaField_Obstacle_Single_02')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withShrimp(airSky(j2)), ...airRow(j2 + DBL_SPAN + 40, 6)],
      jumps: [j1, j2], width: 1540,
    };
  },
  // ── ด่าน "ป่ากล้วยลึกลับ" (ผจญภัยรายสัปดาห์ ด่าน 2) — แมพตั้งต้นสั้น ๆ มีของของด่านครบทุกชิ้น ผู้ใช้จัดต่อเอง ──
  // 152 — ป่ากล้วย 1 · ปากป่า วิ่งเก็บเฉย ๆ
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 480, 6, true)],
    jumps: [], width: 960,
  }),
  // 153 — ป่ากล้วย 2 · รากไม้โผล่ แล้วก้อนหินมอส
  (x) => {
    const j1 = x + 260, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [jungleObs(j1, 'Single_01'), jungleObs(j2, 'Single_02')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...airHop(j2)],
      jumps: [j1, j2], width: 1220,
    };
  },
  // 154 — ป่ากล้วย 3 · เถาวัลย์ห้อยต่ำ หมอบครั้งแรก
  (x) => ({
    obs: [propObs(x + 470, 'bananaJungle_Obstacle_Crouch_01')], pit: [],
    fish: [...airTo(x + 60, x + 400), ...airLow(x + 528), ...airRow(x + 720, 4)],
    jumps: [], width: 1020,
  }),
  // 155 — ป่ากล้วย 4 · แท่นรากไม้ แล้วทางโล่งให้ดาวร่วงลงมา
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 340, lift: 84, art: 'jungleRoot' };
    return {
      obs: [], pit: [], plats: [a],
      fish: [...airTo(x + 40, j), ...airOn(a), ...airRow(x + 1140, 2)],
      jumps: [j], width: 1320,
    };
  },
  // 156 — ป่ากล้วย 5 · เถาวัลย์หนาม → พัก → ท่อนไม้พันเถาวัลย์
  (x) => {
    const j1 = x + 240, j2 = j1 + JUMP_SPAN + 320;
    return {
      obs: [jungleObs(j1, 'Single_03'), jungleObs(j2, 'Single_04')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withKibble(airHop(j2), 'cluster')],
      jumps: [j1, j2], width: 1260,
    };
  },
  // 157 — ป่ากล้วย 6 · ใบกล้วยยักษ์ หมอบแล้วค่อยกระโดดผลไม้หนาม
  (x) => {
    const low = x + 280, j = low + 112 + 280;
    return {
      obs: [propObs(low, 'bananaJungle_Obstacle_Crouch_03'), jungleObs(j, 'Single_05')], pit: [],
      fish: [...airTo(x + 40, x + 230), ...airLow(low + 58), ...airTo(low + 170, j), ...airHop(j)],
      jumps: [j], width: 1260,
    };
  },
  // 158 — ป่ากล้วย 7 · แท่นเห็ดป่าสองดอก
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 240, lift: 80, art: 'jungleShroom' }, b = { kind: 'ledge', x: x + 700, w: 280, lift: 92, art: 'jungleShroom' };
    return {
      obs: [], pit: [], plats: [a, b],
      fish: [...airTo(x + 40, j), ...airOn(a), ...withTreat(airOn(b), 'jelly'), ...airRow(x + 1070, 4)],
      jumps: [j], width: 1360,
    };
  },
  // 159 — ป่ากล้วย 8 · ตอไม้คู่ต่างระดับ แล้วฝักหนามห้อย
  (x) => {
    const j = x + 240, low = j + JUMP_SPAN + 320;
    return {
      obs: [jungleObs(j, 'Single_06'), propObs(low, 'bananaJungle_Obstacle_Crouch_02')], pit: [],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airTo(j + JUMP_SPAN + 40, low - 60), ...airLow(low + 54), ...airRow(low + 230, 3)],
      jumps: [j], width: 1320,
    };
  },
  // 160 — ป่ากล้วย 9 · ทางเข้าลาน ไอเทมประจำสัปดาห์
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 660, 4)],
    jumps: [], width: 900,
  }),
  // 161 — ป่ากล้วย 10 · ลานเถาวัลย์ ห้ามวางอะไรเลย (มินิเกมลูกสมุนโหนเถา)
  (x) => ({ obs: [], pit: [], fish: [], jumps: [], width: 1760 }),
  // 162 — ป่ากล้วย 11 · แท่นกล้วยพันเถาวัลย์ เลือกได้ว่าจะขึ้นบนหรือกระโดดล่าง
  (x) => {
    const j = x + 220, p = { kind: 'ledge', x: x + 330, w: 420, lift: 88, art: 'jungleNana' }, j2 = x + 930;
    return {
      obs: [jungleObs(j2, 'Single_02')], pit: [], plats: [p],
      fish: [...airTo(x + 40, j), ...withTreat(airOn(p), 'jelly'), ...airHop(j2)],
      jumps: [j, j2], width: 1400,
    };
  },
  // 163 — ป่ากล้วย 12 · รากไม้ ท่อนไม้ แล้ววิ่งเข้าเส้นชัย
  (x) => {
    const j1 = x + 220, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [jungleObs(j1, 'Single_01'), jungleObs(j2, 'Single_04')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withShrimp(airHop(j2)), ...airRow(j2 + JUMP_SPAN + 40, 6)],
      jumps: [j1, j2], width: 1440,
    };
  },
  // ── ด่าน "เส้นทางหลบหนีริมแม่น้ำ" (ผจญภัยรายสัปดาห์ ด่าน 3) — แมพตั้งต้นสั้น ๆ มีของของด่านครบทุกชิ้น ผู้ใช้จัดต่อเอง ──
  // 164 — ริมแม่น้ำ 1 · พ้นชายป่า วิ่งเก็บเฉย ๆ
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 480, 6, true)],
    jumps: [], width: 960,
  }),
  // 165 — ริมแม่น้ำ 2 · โขดหินริมฝั่ง แล้วกองกิ่งไม้
  (x) => {
    const j1 = x + 260, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [riverObs(j1, 'Single_01'), riverObs(j2, 'Single_04')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...airHop(j2)],
      jumps: [j1, j2], width: 1220,
    };
  },
  // 166 — ริมแม่น้ำ 3 · คานสะพานหัก หมอบครั้งแรก
  (x) => ({
    obs: [propObs(x + 460, 'bananaRiver_Obstacle_Crouch_01')], pit: [],
    fish: [...airTo(x + 60, x + 400), ...airLow(x + 528), ...airRow(x + 740, 4)],
    jumps: [], width: 1020,
  }),
  // 167 — ริมแม่น้ำ 4 · แพไม้ลอยน้ำ แล้วทางโล่งให้ดาวร่วงลงมา
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: j + 130, w: 320, lift: 40, art: 'riverRaft' };
    return {
      obs: [], pit: [{ x: j + 50, w: 440 }], plats: [a],
      fish: [...airTo(x + 40, j), ...airOn(a), ...airRow(x + 1160, 2)],
      jumps: [j], width: 1340,
    };
  },
  // 168 — ริมแม่น้ำ 5 · แอ่งน้ำลึก แล้วท่อนไม้เปียกน้ำ
  (x) => {
    const j1 = x + 240, j2 = j1 + JUMP_SPAN + 320;
    return {
      obs: [riverObs(j2, 'Single_02')], pit: [{ x: j1 + HALF - 62, w: 124 }],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withKibble(airHop(j2), 'cluster')],
      jumps: [j1, j2], width: 1260,
    };
  },
  // 169 — ริมแม่น้ำ 6 · แท่นหินกลางน้ำ กระโดดข้ามเป็นช่วง ๆ
  (x) => {
    const j = x + 240, plats = [0, 1, 2].map((i) => ({ kind: 'ledge', x: j + 120 + i * 240, w: 150, lift: 56, art: 'riverStone' }));
    return {
      obs: [], pit: [{ x: j + 50, w: 750 }], plats,
      fish: [...airTo(x + 40, j), ...plats.flatMap((p) => withTreat(airOn(p), 'jelly')), ...airRow(x + 1160, 5)],
      jumps: [j, j + 230, j + 470], width: 1520,
    };
  },
  // 170 — ริมแม่น้ำ 7 · เถาวัลย์ริมผา หมอบแล้วค่อยกระโดดซากสะพาน
  (x) => {
    const low = x + 280, j = low + 124 + 280;
    return {
      obs: [propObs(low, 'bananaRiver_Obstacle_Crouch_02'), riverObs(j, 'Single_03')], pit: [],
      fish: [...airTo(x + 40, x + 230), ...airLow(low + 58), ...airTo(low + 180, j), ...airHop(j)],
      jumps: [j], width: 1280,
    };
  },
  // 171 — ริมแม่น้ำ 8 · สายน้ำพุ่ง ไปถึงตอนน้ำหยุดพอดี กระโดดครั้งเดียวผ่าน
  (x) => {
    const j = x + 420;
    return {
      obs: [], pit: [], hazards: [{ kind: 'geyser', x: j + HALF - 23, phase: 0 }],
      fish: [...airTo(x + 40, j), ...airHop(j), ...airRow(j + JUMP_SPAN + 60, 6)],
      jumps: [j], width: 1200,
    };
  },
  // 172 — ริมแม่น้ำ 9 · ใบบัวใหญ่สองใบ
  (x) => {
    const j = x + 230, plats = [0, 1].map((i) => ({ kind: 'ledge', x: j + 120 + i * 245, w: 170, lift: 40, art: 'riverLily' }));
    return {
      obs: [], pit: [{ x: j + 50, w: 525 }], plats,
      fish: [...airTo(x + 40, j), ...plats.flatMap((p) => withKibble(airOn(p), 'all')), ...airRow(x + 1220, 3)],
      jumps: [j, j + 235], width: 1440,
    };
  },
  // 173 — ริมแม่น้ำ 10 · กิ่งไม้ริมน้ำ แล้วสายน้ำพุ่ง
  (x) => {
    const low = x + 280, j = low + 140 + 380;
    return {
      obs: [propObs(low, 'bananaRiver_Obstacle_Crouch_03')], pit: [], hazards: [{ kind: 'geyser', x: j + HALF - 23, phase: 0 }],
      fish: [...airTo(x + 40, x + 230), ...airLow(low + 62), ...airTo(low + 200, j), ...withTreat(airHop(j), 'jelly'), ...airRow(j + JUMP_SPAN + 100, 4)],
      jumps: [j], width: 1400,
    };
  },
  // 174 — ริมแม่น้ำ 11 · ทางเข้าท่าแพ ไอเทมประจำสัปดาห์
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 660, 4)],
    jumps: [], width: 900,
  }),
  // 175 — ริมแม่น้ำ 12 · ท่าแพ ห้ามวางอะไรเลย (มินิเกมแพกล้วยหนีแก่ง)
  (x) => ({ obs: [], pit: [], fish: [], jumps: [], width: 2000 }),
  // 176 — ริมแม่น้ำ 13 · แอ่งน้ำ แล้วโขดหิน
  (x) => {
    const j1 = x + 220, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [riverObs(j2, 'Single_01')], pit: [{ x: j1 + HALF - 62, w: 124 }],
      fish: [...airTo(x + 40, j1), ...withTreat(airHop(j1), 'jelly'), ...airTo(j1 + JUMP_SPAN + 40, j2), ...airHop(j2)],
      jumps: [j1, j2], width: 1220,
    };
  },
  // 177 — ริมแม่น้ำ 14 · ซากสะพาน ท่อนไม้ แล้ววิ่งเข้าเส้นชัย
  (x) => {
    const j1 = x + 220, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [riverObs(j1, 'Single_03'), riverObs(j2, 'Single_02')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withShrimp(airHop(j2)), ...airRow(j2 + JUMP_SPAN + 40, 6)],
      jumps: [j1, j2], width: 1440,
    };
  },
  // ── ด่าน "หุบเขากล้วยต้องคำสาป" (ผจญภัยรายสัปดาห์ ด่าน 4) — แมพตั้งต้นสั้น ๆ มีของของด่านครบทุกชิ้น ผู้ใช้จัดต่อเอง ──
  // 178 — หุบเขาต้องคำสาป 1 · ปากหุบเขา วิ่งเก็บเฉย ๆ
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 480, 6, true)],
    jumps: [], width: 960,
  }),
  // 179 — หุบเขาต้องคำสาป 2 · เศษเสาหิน แล้วรากไม้กลายพันธุ์
  (x) => {
    const j1 = x + 260, j2 = j1 + JUMP_SPAN + 300;
    return {
      obs: [valleyObs(j1, 'Single_01'), valleyObs(j2, 'Single_03')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...airHop(j2)],
      jumps: [j1, j2], width: 1220,
    };
  },
  // 180 — หุบเขาต้องคำสาป 3 · คานหินโบราณ หมอบครั้งแรก
  (x) => ({
    obs: [propObs(x + 460, 'bananaValley_Obstacle_Crouch_01')], pit: [],
    fish: [...airTo(x + 60, x + 400), ...airLow(x + 550), ...airRow(x + 760, 4)],
    jumps: [], width: 1040,
  }),
  // 181 — หุบเขาต้องคำสาป 4 · พื้นพลังคำสาป แล้วหนามกล้วย
  (x) => {
    const j1 = x + 240, j2 = j1 + JUMP_SPAN + 320;
    return {
      obs: [valleyObs(j1, 'Single_06'), valleyObs(j2, 'Single_05')], pit: [],
      fish: [...airTo(x + 40, j1), ...airHop(j1), ...airTo(j1 + JUMP_SPAN + 40, j2), ...withKibble(airHop(j2), 'cluster')],
      jumps: [j1, j2], width: 1260,
    };
  },
  // 182 — หุบเขาต้องคำสาป 5 · ผลึกคำสาป กระโดดสองชั้น แล้วทางโล่งให้ดาวร่วงลงมา
  (x) => {
    const j = x + 320;
    return {
      obs: [valleyObs(j, 'Single_02')], pit: [],
      fish: [...airTo(x + 40, j), ...airSky(j), ...airRow(j + DBL_SPAN + 480, 3)],
      jumps: [j], width: 1420,
    };
  },
  // 183 — หุบเขาต้องคำสาป 6 · แท่นหินลอยเหนือเหวหมอก
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 340, lift: 84, art: 'valleyStone' };
    return {
      obs: [], pit: [{ x: x + 290, w: 420 }], plats: [a],
      fish: [...airTo(x + 40, j), ...withTreat(airOn(a), 'jelly'), ...airRow(x + 900, 4)],
      jumps: [j], width: 1240,
    };
  },
  // 184 — หุบเขาต้องคำสาป 7 · เถาวัลย์คำสาป หมอบแล้วค่อยกระโดดเศษเสา
  (x) => {
    const low = x + 280, j = low + 104 + 280;
    return {
      obs: [propObs(low, 'bananaValley_Obstacle_Crouch_02'), valleyObs(j, 'Single_01')], pit: [],
      fish: [...airTo(x + 40, x + 230), ...airLow(low + 52), ...airTo(low + 170, j), ...airHop(j)],
      jumps: [j], width: 1260,
    };
  },
  // 185 — หุบเขาต้องคำสาป 8 · ก้อนหินผนึกเวท กระโดดสองชั้น
  (x) => {
    const j = x + 340;
    return {
      obs: [valleyObs(j, 'Single_04')], pit: [],
      fish: [...airTo(x + 40, j), ...withKibble(airSky(j), 'all'), ...airRow(j + DBL_SPAN + 60, 4)],
      jumps: [j], width: 1160,
    };
  },
  // 186 — หุบเขาต้องคำสาป 9 · แท่นผลึกเวทมนตร์สองแท่น ข้ามเหวหมอก
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 260, lift: 84, art: 'valleyCrystal' }, b = { kind: 'ledge', x: x + 730, w: 280, lift: 96, art: 'valleyCrystal' };
    return {
      obs: [], pit: [{ x: x + 290, w: 760 }], plats: [a, b],
      fish: [...airTo(x + 40, j), ...airOn(a), ...airOn(b), ...airRow(x + 1240, 4)],
      jumps: [j, x + 580], width: 1540,
    };
  },
  // 187 — หุบเขาต้องคำสาป 10 · ผลึกห้อยจากผา แล้วพื้นพลังคำสาป
  (x) => {
    const low = x + 280, j = low + 136 + 340;
    return {
      obs: [propObs(low, 'bananaValley_Obstacle_Crouch_03'), valleyObs(j, 'Single_06')], pit: [],
      fish: [...airTo(x + 40, x + 230), ...airLow(low + 62), ...airTo(low + 220, j), ...withTreat(airHop(j), 'jelly'), ...airRow(j + JUMP_SPAN + 80, 4)],
      jumps: [j], width: 1340,
    };
  },
  // 188 — หุบเขาต้องคำสาป 11 · แท่นกล้วยหิน แล้วรากไม้กลายพันธุ์
  (x) => {
    const j = x + 230, a = { kind: 'ledge', x: x + 330, w: 400, lift: 84, art: 'valleyBoat' }, j2 = x + 940;
    return {
      obs: [valleyObs(j2, 'Single_03')], pit: [{ x: x + 300, w: 420 }], plats: [a],
      fish: [...airTo(x + 40, j), ...withKibble(airOn(a), 'all'), ...airHop(j2), ...airRow(j2 + JUMP_SPAN + 50, 3)],
      jumps: [j, j2], width: 1420,
    };
  },
  // 189 — หุบเขาต้องคำสาป 12 · ทางเข้าซากแท่นบูชา ไอเทมประจำสัปดาห์
  (x) => ({
    obs: [], pit: [],
    fish: [...airRow(x + 60, 6), ...airRow(x + 660, 4)],
    jumps: [], width: 900,
  }),
  // 190 — หุบเขาต้องคำสาป 13 · ลานแท่นบูชา ห้ามวางอะไรเลย (มินิเกมปลดผนึกดาว + เงาราชากล้วย)
  (x) => ({ obs: [], pit: [], fish: [], jumps: [], width: 2000 }),
  // 191 — หุบเขาต้องคำสาป 14 · หนามกล้วย แล้วเถาวัลย์คำสาป
  (x) => {
    const j = x + 240, low = j + JUMP_SPAN + 320;
    return {
      obs: [valleyObs(j, 'Single_05'), propObs(low, 'bananaValley_Obstacle_Crouch_02')], pit: [],
      fish: [...airTo(x + 40, j), ...withTreat(airHop(j), 'jelly'), ...airTo(j + JUMP_SPAN + 40, low - 50), ...airLow(low + 52)],
      jumps: [j], width: 1200,
    };
  },
  // 192 — หุบเขาต้องคำสาป 15 · ข้ามเหวหมอก แล้ววิ่งเข้าประตูอาณาจักรราชากล้วย
  (x) => {
    const j = x + 240;
    return {
      obs: [], pit: [{ x: j + HALF - 62, w: 124 }],
      fish: [...airTo(x + 40, j), ...withShrimp(airHop(j)), ...airRow(j + JUMP_SPAN + 40, 11)],
      jumps: [j], width: 1500,
    };
  },
];

/**
 * ท่อนของผจญภัยรายสัปดาห์: ขยายความกว้างให้เสร็จก่อน (spreadChunk) แล้วเรียงแถวพื้นใหม่ให้ห่าง FISH_GAP เท่ากันทุกตัว
 * ต่อกับโค้ง/แถวใต้คานข้าง ๆ พอดีช่อง — ถ้าขยายทีหลัง ที่ว่างที่แทรกจะไปโผล่กลางแถว ปลาห่างไม่เท่ากัน
 */
const airy = (make) => (x0) => {
  const c = make(x0), rows = new Map();
  c.width = spreadChunk(c, x0, c.width);
  c.exact = true;                       // ขยายแล้ว เกมไม่ต้องขยายซ้ำ
  for (const f of c.fish) if (f.row) rows.set(f.row, [...(rows.get(f.row) || []), f.x]);
  const still = c.fish.filter((f) => !f.row && Math.abs(f.y - RUN_Y) < 45), lay = new Map();
  for (const [row, xs] of rows) {
    const a = Math.min(...xs), b = Math.max(...xs);
    const prev = still.filter((f) => f.x < a && a - f.x < 200).sort((p, q) => q.x - p.x)[0];
    const next = still.filter((f) => f.x > b && f.x - b < 200).sort((p, q) => p.x - q.x)[0];
    const from = prev ? prev.x + stepOff(prev) : a, to = next ? next.x - stepOff(next) : b;
    const n = Math.max(1, Math.floor((to - from) / FISH_GAP + 0.02) + 1), start = next ? to - (n - 1) * FISH_GAP : from;
    lay.set(row, row.wave && n > 3 ? fishWave(start, n, FISH_GAP, Math.max(1, Math.round((n - 1) / 4))) : fishRun(start, n, FISH_GAP));
  }
  c.fish = c.fish.flatMap((f) => { if (!f.row) return [f]; const got = lay.get(f.row) || []; lay.delete(f.row); return got; });
  // เฉลยของลายกระโดดสองชั้น = กดสองครั้ง (หน้าออกแบบใช้จำลองการวิ่ง)
  for (const j of c.jumps.slice()) if (c.fish.some((f) => f.keep && f.x > j && f.x < j + DBL_SPAN)) c.jumps.push(j + DOUBLE_AT * SPEED.run);
  return c;
};
for (let i = 130; i <= 192; i++) PATTERNS[i] = airy(PATTERNS[i]);


// ─────────────────────────────────────────────────────────────
// ชนิดกับความยากของแต่ละท่อน — ใช้ให้ตัวประกอบเส้นทางเลือกได้อย่างมีกฎ
//
// ทำไมต้องมี: ของเดิม route ของแต่ละด่านเป็นลำดับที่เขียนมือตายตัว 20 ท่อน
// ทุกตาจึงเจอเส้นทางเดิมเป๊ะ และการจะทำให้ด่านหนึ่ง "ยากขึ้นเรื่อย ๆ" ต้องนั่งเรียงเอง
//
// kind ใช้ตอบว่าท่อนนี้ทำหน้าที่อะไรในจังหวะของด่าน:
//   safe      พื้นโล่ง ให้หายใจ ไม่มีอะไรต้องหลบ
//   obstacle  ของขวางมาตรฐาน หนึ่งจังหวะ
//   challenge ต้องต่อสองท่าขึ้นไป หรือพลาดแล้วเจ็บแน่
//   recovery  มีของให้เก็บเยอะ ไว้ต่อหลังท่อนโหด
// diff 1-5 ใช้คุมเส้นความยากของทั้งฉาก
// ─────────────────────────────────────────────────────────────
export const PATTERN_META = [
  { kind: 'safe', diff: 1 },        // 0  ทางเรียบ
  { kind: 'obstacle', diff: 2 },    // 1  หนามเดี่ยว
  { kind: 'obstacle', diff: 2 },    // 2  คานเตี้ย
  { kind: 'obstacle', diff: 2 },    // 3  หลุมเดี่ยว
  { kind: 'challenge', diff: 4 },   // 4  กระโดดแล้วหมอบ
  { kind: 'challenge', diff: 4 },   // 5  สองหลุมติด
  { kind: 'obstacle', diff: 3 },    // 6  หนามคู่
  { kind: 'obstacle', diff: 3 },    // 7
  { kind: 'obstacle', diff: 3 },    // 8
  { kind: 'recovery', diff: 2 },    // 9
  { kind: 'obstacle', diff: 3 },    // 10
  { kind: 'challenge', diff: 4 },   // 11
  { kind: 'recovery', diff: 2 },    // 12
  { kind: 'obstacle', diff: 3 },    // 13
  { kind: 'challenge', diff: 4 },   // 14
  { kind: 'challenge', diff: 5 },   // 15
  { kind: 'obstacle', diff: 3 },    // 16
  { kind: 'challenge', diff: 4 },   // 17
  { kind: 'challenge', diff: 4 },   // 18
  { kind: 'obstacle', diff: 2 },    // 19 อุโมงค์สั้น
  { kind: 'challenge', diff: 4 },   // 20 อุโมงค์ยาว
  { kind: 'challenge', diff: 5 },   // 21 อุโมงค์คั่นช่องหายใจ
  { kind: 'challenge', diff: 5 },   // 22 กระโดดแล้วเข้าอุโมงค์
  { kind: 'obstacle', diff: 3 },    // 23 หลุมกว้างเดี่ยว (ท่อนสอนของอวกาศ)
  { kind: 'challenge', diff: 5 },   // 24 หลุมกว้างสองหลุมติด
  { kind: 'challenge', diff: 4 },   // 25 หลุมกว้างแล้วต่อคาน
  { kind: 'challenge', diff: 4 },   // 26 กระโดด-หมอบ-กระโดด
  { kind: 'challenge', diff: 4 },   // 27 หมอบ-กระโดด-หมอบ
  { kind: 'challenge', diff: 5 },   // 28 สลับสี่จังหวะรวด
  { kind: 'recovery', diff: 2 },    // 29 ทางเกล็ดหิมะ
  { kind: 'challenge', diff: 5 },   // 30 แท่งน้ำแข็งบีบระยะ

  // ── ด่าน "ครัวกลางคืน" ที่จัดเองทั้งด่าน (ดู route ของฉาก night) ──
  { kind: 'safe', diff: 1 },        // 31 ครัวกลางคืน · ท่อน 1
  { kind: 'recovery', diff: 2 },    // 32 ครัวกลางคืน · ท่อน 2
  { kind: 'obstacle', diff: 3 },    // 33 ครัวกลางคืน · ท่อน 3
  { kind: 'obstacle', diff: 3 },    // 34 ครัวกลางคืน · ท่อน 4
  { kind: 'safe', diff: 1 },        // 35 ครัวกลางคืน · ท่อน 5
  { kind: 'obstacle', diff: 3 },    // 36 ครัวกลางคืน · ท่อน 6
  { kind: 'obstacle', diff: 2 },    // 37 ครัวกลางคืน · ท่อน 7
  { kind: 'obstacle', diff: 3 },    // 38 ครัวกลางคืน · ท่อน 8
  { kind: 'safe', diff: 1 },        // 39 ครัวกลางคืน · ท่อน 9
  { kind: 'obstacle', diff: 3 },    // 40 ครัวกลางคืน · ท่อน 10
  { kind: 'obstacle', diff: 2 },    // 41 ครัวกลางคืน · ท่อน 11
  { kind: 'obstacle', diff: 3 },    // 42 ครัวกลางคืน · ท่อน 12
  { kind: 'obstacle', diff: 3 },    // 43 ครัวกลางคืน · ท่อน 13
  { kind: 'recovery', diff: 2 },    // 44 ครัวกลางคืน · ท่อน 14
  { kind: 'obstacle', diff: 2 },    // 45 ครัวกลางคืน · ท่อน 15
  { kind: 'obstacle', diff: 2 },    // 46 ครัวกลางคืน · ท่อน 16
  { kind: 'obstacle', diff: 2 },    // 47 ครัวกลางคืน · ท่อน 17
  { kind: 'recovery', diff: 2 },    // 48 ครัวกลางคืน · ท่อน 18
  { kind: 'obstacle', diff: 2 },    // 49 ครัวกลางคืน · ท่อน 19
  { kind: 'recovery', diff: 2 },    // 50 ครัวกลางคืน · ท่อน 20
  { kind: 'safe', diff: 1 },        // 51 ครัวกลางคืน · ท่อน 1
  { kind: 'recovery', diff: 2 },    // 52 ครัวกลางคืน · ท่อน 2
  { kind: 'recovery', diff: 2 },    // 53 ครัวกลางคืน · ท่อน 18
  { kind: 'safe', diff: 1 },        // 54 สวนกลางวัน · ท่อน 1
  { kind: 'challenge', diff: 4 },   // 55 สวนกลางวัน · ท่อน 2
  { kind: 'obstacle', diff: 3 },    // 56 สวนกลางวัน · ท่อน 3
  { kind: 'challenge', diff: 4 },   // 57 สวนกลางวัน · ท่อน 4
  { kind: 'challenge', diff: 4 },   // 58 สวนกลางวัน · ท่อน 5
  { kind: 'recovery', diff: 2 },    // 59 สวนกลางวัน · ท่อน 6
  { kind: 'recovery', diff: 2 },    // 60 สวนกลางวัน · ท่อน 7
  { kind: 'obstacle', diff: 3 },    // 61 สวนกลางวัน · ท่อน 8
  { kind: 'obstacle', diff: 2 },    // 62 สวนกลางวัน · ท่อน 9
  { kind: 'challenge', diff: 4 },   // 63 สวนกลางวัน · ท่อน 10
  { kind: 'obstacle', diff: 3 },    // 64 สวนกลางวัน · ท่อน 11
  { kind: 'obstacle', diff: 2 },    // 65 สวนกลางวัน · ท่อน 12
  { kind: 'obstacle', diff: 2 },    // 66 สวนกลางวัน · ท่อน 13
  { kind: 'obstacle', diff: 2 },    // 67 สวนกลางวัน · ท่อน 14
  { kind: 'challenge', diff: 4 },   // 68 สวนกลางวัน · ท่อน 15
  { kind: 'obstacle', diff: 3 },    // 69 สวนกลางวัน · ท่อน 16
  { kind: 'recovery', diff: 2 },    // 70 สวนกลางวัน · ท่อน 17
  { kind: 'obstacle', diff: 3 },    // 71 สวนกลางวัน · ท่อน 18
  { kind: 'challenge', diff: 4 },   // 72 สวนกลางวัน · ท่อน 19
  { kind: 'recovery', diff: 2 },    // 73 สวนกลางวัน · ท่อน 20
  { kind: 'safe', diff: 1 },    // 74  ครัวกลางคืน · ท่อน 1
  { kind: 'recovery', diff: 2 },    // 75  ครัวกลางคืน · ท่อน 2
  { kind: 'obstacle', diff: 3 },    // 76  ครัวกลางคืน · ท่อน 3
  { kind: 'obstacle', diff: 3 },    // 77  ครัวกลางคืน · ท่อน 4
  { kind: 'safe', diff: 1 },    // 78  ครัวกลางคืน · ท่อน 5
  { kind: 'obstacle', diff: 3 },    // 79  ครัวกลางคืน · ท่อน 6
  { kind: 'safe', diff: 1 },    // 80  ครัวกลางคืน · ท่อน 9
  { kind: 'obstacle', diff: 3 },    // 81  ครัวกลางคืน · ท่อน 10
  { kind: 'obstacle', diff: 2 },    // 82  ครัวกลางคืน · ท่อน 11
  { kind: 'obstacle', diff: 3 },    // 83  ครัวกลางคืน · ท่อน 12
  { kind: 'recovery', diff: 2 },    // 84  ครัวกลางคืน · ท่อน 14
  { kind: 'obstacle', diff: 2 },    // 85  ครัวกลางคืน · ท่อน 15
  { kind: 'obstacle', diff: 2 },    // 86  ครัวกลางคืน · ท่อน 16
  { kind: 'obstacle', diff: 2 },    // 87  ครัวกลางคืน · ท่อน 17
  { kind: 'recovery', diff: 2 },    // 88  ครัวกลางคืน · ท่อน 18
  { kind: 'obstacle', diff: 2 },    // 89  ครัวกลางคืน · ท่อน 19
  { kind: 'recovery', diff: 2 },    // 90  ครัวกลางคืน · ท่อน 20
  { kind: 'safe', diff: 1 },    // 91  สวนกลางวัน · ท่อน 1
  { kind: 'challenge', diff: 4 },    // 92  สวนกลางวัน · ท่อน 2
  { kind: 'obstacle', diff: 3 },    // 93  สวนกลางวัน · ท่อน 3
  { kind: 'challenge', diff: 4 },    // 94  สวนกลางวัน · ท่อน 4
  { kind: 'challenge', diff: 4 },    // 95  สวนกลางวัน · ท่อน 5
  { kind: 'recovery', diff: 2 },    // 96  สวนกลางวัน · ท่อน 6
  { kind: 'recovery', diff: 2 },    // 97  สวนกลางวัน · ท่อน 7
  { kind: 'obstacle', diff: 3 },    // 98  สวนกลางวัน · ท่อน 8
  { kind: 'obstacle', diff: 2 },    // 99  สวนกลางวัน · ท่อน 9
  { kind: 'obstacle', diff: 3 },    // 100  สวนกลางวัน · ท่อน 11
  { kind: 'obstacle', diff: 2 },    // 101  สวนกลางวัน · ท่อน 12
  { kind: 'obstacle', diff: 2 },    // 102  สวนกลางวัน · ท่อน 13
  { kind: 'obstacle', diff: 2 },    // 103  สวนกลางวัน · ท่อน 14
  { kind: 'challenge', diff: 4 },    // 104  สวนกลางวัน · ท่อน 15
  { kind: 'obstacle', diff: 3 },    // 105  สวนกลางวัน · ท่อน 16
  { kind: 'recovery', diff: 2 },    // 106  สวนกลางวัน · ท่อน 17
  { kind: 'obstacle', diff: 3 },    // 107  สวนกลางวัน · ท่อน 18
  { kind: 'challenge', diff: 4 },    // 108  สวนกลางวัน · ท่อน 19
  { kind: 'recovery', diff: 2 },    // 109  สวนกลางวัน · ท่อน 20
  { kind: 'safe', diff: 1 },    // 110  ถ้ำคริสตัล · ท่อน 1
  { kind: 'obstacle', diff: 2 },    // 111  ถ้ำคริสตัล · ท่อน 2
  { kind: 'obstacle', diff: 2 },    // 112  ถ้ำคริสตัล · ท่อน 3
  { kind: 'recovery', diff: 2 },    // 113  ถ้ำคริสตัล · ท่อน 4
  { kind: 'recovery', diff: 2 },    // 114  ถ้ำคริสตัล · ท่อน 5
  { kind: 'obstacle', diff: 2 },    // 115  ถ้ำคริสตัล · ท่อน 6
  { kind: 'obstacle', diff: 3 },    // 116  ถ้ำคริสตัล · ท่อน 7
  { kind: 'obstacle', diff: 2 },    // 117  ถ้ำคริสตัล · ท่อน 8
  { kind: 'obstacle', diff: 2 },    // 118  ถ้ำคริสตัล · ท่อน 9
  { kind: 'challenge', diff: 5 },    // 119  ถ้ำคริสตัล · ท่อน 10
  { kind: 'recovery', diff: 2 },    // 120  ถ้ำคริสตัล · ท่อน 11
  { kind: 'obstacle', diff: 3 },    // 121  ถ้ำคริสตัล · ท่อน 12
  { kind: 'obstacle', diff: 3 },    // 122  ถ้ำคริสตัล · ท่อน 13
  { kind: 'obstacle', diff: 2 },    // 123  ถ้ำคริสตัล · ท่อน 14
  { kind: 'challenge', diff: 5 },    // 124  ถ้ำคริสตัล · ท่อน 15
  { kind: 'recovery', diff: 2 },    // 125  ถ้ำคริสตัล · ท่อน 16
  { kind: 'challenge', diff: 4 },    // 126  ถ้ำคริสตัล · ท่อน 17
  { kind: 'challenge', diff: 5 },    // 127  ถ้ำคริสตัล · ท่อน 18
  { kind: 'recovery', diff: 2 },    // 128  ถ้ำคริสตัล · ท่อน 19
  { kind: 'challenge', diff: 4 },    // 129  ถ้ำคริสตัล · ท่อน 20

  // ── ทุ่งกล้วยแห่งความสุข (ผจญภัยรายสัปดาห์ ด่าน 1) ──
  { kind: 'safe', diff: 1 },        // 130 ทุ่งกล้วย · ท่อน 1
  { kind: 'obstacle', diff: 1 },    // 131 ทุ่งกล้วย · ท่อน 2
  { kind: 'safe', diff: 1 },        // 132 ทุ่งกล้วย · ท่อน 3
  { kind: 'obstacle', diff: 1 },    // 133 ทุ่งกล้วย · ท่อน 4
  { kind: 'obstacle', diff: 1 },    // 134 ทุ่งกล้วย · ท่อน 5
  { kind: 'obstacle', diff: 1 },    // 135 ทุ่งกล้วย · ท่อน 6
  { kind: 'obstacle', diff: 2 },    // 136 ทุ่งกล้วย · ท่อน 7
  { kind: 'recovery', diff: 1 },    // 137 ทุ่งกล้วย · ท่อน 8
  { kind: 'safe', diff: 1 },        // 138 ทุ่งกล้วย · ท่อน 9
  { kind: 'recovery', diff: 1 },    // 139 ทุ่งกล้วย · ท่อน 10
  { kind: 'obstacle', diff: 2 },    // 140 ทุ่งกล้วย · ท่อน 11
  { kind: 'obstacle', diff: 2 },    // 141 ทุ่งกล้วย · ท่อน 12
  { kind: 'obstacle', diff: 2 },    // 142 ทุ่งกล้วย · ท่อน 13
  { kind: 'recovery', diff: 1 },    // 143 ทุ่งกล้วย · ท่อน 14
  { kind: 'obstacle', diff: 2 },    // 144 ทุ่งกล้วย · ท่อน 15
  { kind: 'obstacle', diff: 2 },    // 145 ทุ่งกล้วย · ท่อน 16
  { kind: 'obstacle', diff: 2 },    // 146 ทุ่งกล้วย · ท่อน 17
  { kind: 'obstacle', diff: 1 },    // 147 ทุ่งกล้วย · ท่อน 18
  { kind: 'safe', diff: 1 },        // 148 ทุ่งกล้วย · ท่อน 19
  { kind: 'obstacle', diff: 2 },    // 149 ทุ่งกล้วย · ท่อน 20
  { kind: 'recovery', diff: 1 },    // 150 ทุ่งกล้วย · ท่อน 21
  { kind: 'obstacle', diff: 2 },    // 151 ทุ่งกล้วย · ท่อน 22

  // ── ป่ากล้วยลึกลับ (ผจญภัยรายสัปดาห์ ด่าน 2) ──
  { kind: 'safe', diff: 1 },        // 152 ป่ากล้วย · ท่อน 1
  { kind: 'obstacle', diff: 1 },    // 153 ป่ากล้วย · ท่อน 2
  { kind: 'obstacle', diff: 1 },    // 154 ป่ากล้วย · ท่อน 3
  { kind: 'recovery', diff: 1 },    // 155 ป่ากล้วย · ท่อน 4
  { kind: 'obstacle', diff: 2 },    // 156 ป่ากล้วย · ท่อน 5
  { kind: 'obstacle', diff: 2 },    // 157 ป่ากล้วย · ท่อน 6
  { kind: 'recovery', diff: 2 },    // 158 ป่ากล้วย · ท่อน 7
  { kind: 'obstacle', diff: 2 },    // 159 ป่ากล้วย · ท่อน 8
  { kind: 'safe', diff: 1 },        // 160 ป่ากล้วย · ท่อน 9
  { kind: 'safe', diff: 1 },        // 161 ป่ากล้วย · ท่อน 10
  { kind: 'obstacle', diff: 2 },    // 162 ป่ากล้วย · ท่อน 11
  { kind: 'obstacle', diff: 2 },    // 163 ป่ากล้วย · ท่อน 12

  // ── เส้นทางหลบหนีริมแม่น้ำ (ผจญภัยรายสัปดาห์ ด่าน 3) ──
  { kind: 'safe', diff: 1 },          // 164 ริมแม่น้ำ · ท่อน 1
  { kind: 'obstacle', diff: 1 },      // 165 ริมแม่น้ำ · ท่อน 2
  { kind: 'obstacle', diff: 1 },      // 166 ริมแม่น้ำ · ท่อน 3
  { kind: 'recovery', diff: 1 },      // 167 ริมแม่น้ำ · ท่อน 4
  { kind: 'obstacle', diff: 2 },      // 168 ริมแม่น้ำ · ท่อน 5
  { kind: 'obstacle', diff: 3 },      // 169 ริมแม่น้ำ · ท่อน 6
  { kind: 'obstacle', diff: 2 },      // 170 ริมแม่น้ำ · ท่อน 7
  { kind: 'obstacle', diff: 2 },      // 171 ริมแม่น้ำ · ท่อน 8
  { kind: 'recovery', diff: 2 },      // 172 ริมแม่น้ำ · ท่อน 9
  { kind: 'obstacle', diff: 3 },      // 173 ริมแม่น้ำ · ท่อน 10
  { kind: 'safe', diff: 1 },          // 174 ริมแม่น้ำ · ท่อน 11
  { kind: 'safe', diff: 1 },          // 175 ริมแม่น้ำ · ท่อน 12
  { kind: 'obstacle', diff: 2 },      // 176 ริมแม่น้ำ · ท่อน 13
  { kind: 'obstacle', diff: 2 },      // 177 ริมแม่น้ำ · ท่อน 14

  // ── หุบเขากล้วยต้องคำสาป (ผจญภัยรายสัปดาห์ ด่าน 4) ──
  { kind: 'safe', diff: 1 },          // 178 หุบเขาต้องคำสาป · ท่อน 1
  { kind: 'obstacle', diff: 2 },      // 179 หุบเขาต้องคำสาป · ท่อน 2
  { kind: 'obstacle', diff: 2 },      // 180 หุบเขาต้องคำสาป · ท่อน 3
  { kind: 'obstacle', diff: 2 },      // 181 หุบเขาต้องคำสาป · ท่อน 4
  { kind: 'obstacle', diff: 3 },      // 182 หุบเขาต้องคำสาป · ท่อน 5
  { kind: 'recovery', diff: 2 },      // 183 หุบเขาต้องคำสาป · ท่อน 6
  { kind: 'obstacle', diff: 2 },      // 184 หุบเขาต้องคำสาป · ท่อน 7
  { kind: 'obstacle', diff: 3 },      // 185 หุบเขาต้องคำสาป · ท่อน 8
  { kind: 'obstacle', diff: 3 },      // 186 หุบเขาต้องคำสาป · ท่อน 9
  { kind: 'obstacle', diff: 3 },      // 187 หุบเขาต้องคำสาป · ท่อน 10
  { kind: 'obstacle', diff: 2 },      // 188 หุบเขาต้องคำสาป · ท่อน 11
  { kind: 'safe', diff: 1 },          // 189 หุบเขาต้องคำสาป · ท่อน 12
  { kind: 'safe', diff: 1 },          // 190 หุบเขาต้องคำสาป · ท่อน 13
  { kind: 'obstacle', diff: 2 },      // 191 หุบเขาต้องคำสาป · ท่อน 14
  { kind: 'obstacle', diff: 2 },      // 192 หุบเขาต้องคำสาป · ท่อน 15
];

/**
 * ประกอบเส้นทางหนึ่งฉากจาก "โควตาชนิดท่อน" แทนการเขียนลำดับมือ
 *
 * กฎกันด่านโหด — สามข้อนี้คือเหตุผลที่ต้องมีตัวประกอบ ไม่ใช่สุ่มดิบ ๆ:
 *   1. ท่อนแรกเป็น safe เสมอ ผู้เล่นต้องได้ตั้งหลักก่อนเจอของ
 *   2. challenge ติดกันได้ไม่เกินสองท่อน ท่อนที่สามต้องเป็นอย่างอื่น
 *   3. หลัง challenge ทุกครั้งต้องมี recovery หรือ safe ตามมาอย่างน้อยหนึ่งท่อน
 *
 * @param pool   ดัชนีแพตเทิร์นที่ด่านนี้ใช้ได้ (แต่ละด่านมีคลังของตัวเอง)
 * @param count  จำนวนท่อนที่ต้องการ
 * @param rnd    ฟังก์ชันสุ่ม 0-1 ส่งเข้ามาได้เพื่อให้เทสซ้ำได้
 */
/**
 * คู่ท่อนที่ "ต่อกันแล้วหลบไม่ได้" — คำนวณครั้งเดียวตอนโหลดโมดูล
 *
 * ── ปัญหาที่ตารางนี้แก้ ──
 * ไม่มีแพตเทิร์นไหนมีคานคร่อมหนามอยู่ในตัวเอง (ตรวจครบทั้ง 29 ท่อนแล้ว)
 * แต่พอเอาสองท่อนมาต่อกัน ท่อนแรกที่จบด้วยคานตรงขอบขวา จะไปคร่อมหนาม
 * ที่อยู่ต้นท่อนถัดไปพอดี — วัดแล้วเกิดกับ 17 คู่จาก 841 คู่ (2%)
 *
 * ใต้คานต้องหมอบ (กระโดดข้ามคานไม่ได้เลย พิสูจน์ด้วยการจำลองส่วนโค้งกระโดดแล้ว)
 * แต่หนามชนแมวที่กำลังหมอบอยู่ = ไม่มีท่าไหนรอด ซึ่งผิดกฎ "ห้ามสร้างแพตเทิร์นที่หลบไม่ได้"
 *
 * ตารางนี้เก็บเป็น Set ของ "a>b" เพราะ composeRoute ต้องถามซ้ำทุกครั้งที่สุ่มท่อน
 * คำนวณสดทุกครั้งจะเรียก PATTERNS 841 ครั้งต่อการสร้างเส้นทางหนึ่งเส้น
 */
const BAD_JOIN = (() => {
  const bad = new Set();
  for (let a = 0; a < PATTERNS.length; a++) {
    const A = PATTERNS[a](0);
    const w = A.width || chunkW;
    for (let b = 0; b < PATTERNS.length; b++) {
      const B = PATTERNS[b](w);
      const all = [...A.obs, ...B.obs];
      const bars = all.filter(isLowObstacle);
      const solid = all.filter((o) => !isLowObstacle(o));
      const clash = bars.some((bar) => solid.some(
        (o) => bar.x < o.x + o.w && o.x < bar.x + bar.w
      ));
      if (clash) bad.add(a + '>' + b);
    }
  }
  return bad;
})();

export function composeRoute(pool, count = 20, rnd = Math.random) {
  const byKind = (k) => pool.filter((p) => PATTERN_META[p].kind === k);
  const safe = byKind('safe');
  const recovery = byKind('recovery');
  const obstacle = byKind('obstacle');
  const challenge = byKind('challenge');

  // ด่านที่คลังไม่ครบทุกชนิด ให้ยืมชนิดที่ใกล้เคียงแทนการล้ม
  // prev = ท่อนก่อนหน้า ใช้กันไม่ให้เลือกท่อนที่ต่อกับมันแล้วหลบไม่ได้ (ดู BAD_JOIN)
  // ถ้ากรองแล้วไม่เหลือตัวเลือกเลย ยอมใช้ของเดิม — เส้นทางที่มีจุดยากดีกว่าไม่มีด่าน
  let prev = -1;
  const pick = (arr, fallback) => {
    let src = arr.length ? arr : fallback;
    if (prev >= 0) {
      const safe = src.filter((p) => !BAD_JOIN.has(prev + '>' + p));
      if (safe.length) src = safe;
    }
    return src[Math.floor(rnd() * src.length)];
  };
  const anyOf = pool;

  // ท่อนพักใช้ recovery กับ safe รวมกัน — ถ้านับเฉพาะ recovery ท่อนโล่งจะโผล่
  // แค่ท่อนแรกท่อนเดียวตลอดทั้งฉาก (วัดแล้วได้ safe 1 ต่อ 20 ท่อน) ซึ่งแน่นเกินไป
  const breather = [...recovery, ...safe];

  const out = [];
  let streak = 0;      // challenge ติดกันมากี่ท่อนแล้ว
  let owed = false;    // ค้างท่อนพักอยู่หรือเปล่า

  for (let i = 0; i < count; i++) {
    let p;
    if (i === 0) {
      p = pick(safe, anyOf);                       // กฎ 1
    } else if (owed) {
      p = pick(breather, anyOf);                   // กฎ 3
    } else if (streak >= 2) {
      p = pick(obstacle.length ? obstacle : breather, anyOf);   // กฎ 2
    } else {
      // ไต่ความยากตามตำแหน่งในฉาก ต้นฉากเจอของเบา ท้ายฉากเจอของหนัก
      // แทรกท่อนพักเป็นระยะด้วย ไม่งั้นทั้งฉากเป็นของขวางล้วนจนไม่มีจังหวะหายใจ
      const t = i / count;
      if (rnd() < 0.18) p = pick(breather, anyOf);
      else if (rnd() < 0.25 + t * 0.45) p = pick(challenge, obstacle);
      else p = pick(obstacle, anyOf);
    }

    const kind = PATTERN_META[p].kind;
    streak = kind === 'challenge' ? streak + 1 : 0;
    owed = kind === 'challenge' && streak >= 2;
    prev = p;
    out.push({ p });
  }

  // ── รอยต่อตอนเส้นทางวนกลับ ──
  // spawnChunk อ่านด้วย chunkIndex % route.length ด่านจึงวนซ้ำไม่รู้จบ
  // ท่อนสุดท้ายจะไปต่อกับท่อนแรกเสมอ แต่ลูปข้างบนตรวจแค่คู่ที่ติดกันในอาเรย์
  // รอยต่อนี้จึงหลุดการตรวจมาตลอด — วัดในเกมจริงแล้วเจอคานคร่อมหนามตรงนี้จริง
  //
  // แก้ที่ท่อนสุดท้ายเพราะมันถูกเลือกด้วยกฎที่หลวมที่สุด (ไม่มีใครต่อจากมันในอาเรย์)
  // เปลี่ยนแล้วกระทบเส้นทางน้อยกว่าการไปเปลี่ยนท่อนแรกซึ่งถูกบังคับให้เป็นท่อนปลอดภัย
  if (out.length > 1) {
    const first = out[0].p;
    const last = out.length - 1;
    if (BAD_JOIN.has(out[last].p + '>' + first)) {
      const safe = pool.filter(
        (p) => !BAD_JOIN.has(p + '>' + first) && !BAD_JOIN.has(out[last - 1].p + '>' + p)
      );
      if (safe.length) out[last].p = safe[Math.floor(rnd() * safe.length)];
    }
  }

  sprinklePickups(out, rnd);
  return out;
}

/**
 * โรยของเก็บลงบนลำดับท่อนที่สุ่มมาแล้ว
 *
 * ── ทำไมต้องมีขั้นนี้แยกต่างหาก ──
 * ตอนที่ยังเขียน route ด้วยมือ ของเก็บติดมากับแต่ละบรรทัดอยู่แล้ว
 * ({ p: 9, kibble: 'alternate', letter: true }) พอเปลี่ยนมาสุ่มลำดับท่อนเอง
 * ผลลัพธ์เหลือแค่ { p } ล้วน ๆ ของเก็บทั้งหมดจึงหายไปเงียบ ๆ ทั้งเกม —
 * ไม่มีตัวอักษร ไม่มีโล่ ไม่มีแม่เหล็ก ไม่มีเม็ดขนม กุ้ง หรือหญ้าเร่งสปีดเลย
 * ขั้นนี้คือขั้นที่เอากลับมา โดยคุมความถี่ให้เท่ากับของเดิมที่เคยปรับจนลงตัวแล้ว
 *
 * ความถี่ต่อ 20 ท่อน (นับจาก route เดิม): ตัวอักษร 5 / เม็ดขนม 5 / หญ้า 3
 * โล่ 2 / กุ้ง 2 / แม่เหล็ก 2
 */
function sprinklePickups(out, rnd) {
  const n = out.length;
  const isChallenge = (i) => PATTERN_META[out[i].p].kind === 'challenge';

  // เว้นท่อนแรกไว้เสมอ เป็นท่อนเปิดฉากที่ต้องโล่ง ๆ ให้ตั้งตัว
  const place = (every, set, avoidChallenge = false) => {
    for (let i = 1 + Math.floor(rnd() * 2); i < n; i += every) {
      let at = Math.min(n - 1, i + (rnd() < 0.5 ? 0 : 1));
      // ตัวอักษรกับของสำคัญไม่ควรไปตกอยู่กลางท่อนยาก ๆ จนเก็บไม่ได้จริง
      if (avoidChallenge && isChallenge(at)) {
        const alt = [at - 1, at + 1].find((k) => k > 0 && k < n && !isChallenge(k));
        if (alt !== undefined) at = alt;
      }
      set(out[at], at);
    }
  };

  place(4, (st) => { st.letter = true; }, true);
  place(4, (st, i) => { st.kibble = i % 2 ? 'cluster' : 'alternate'; });
  place(7, (st) => { st.nip = true; }, true);
  // กระป๋องออกถี่กว่าโล่กับแม่เหล็กเล็กน้อย แต่บางกว่าสปีด
  // เพราะฤทธิ์มันแรงที่สุดในกลุ่มไอเทม (ทะลุได้ทุกอย่าง 5 วินาที)
  // เจอบ่อยกว่านี้แล้วด่านจะไม่มีช่วงที่ต้องหลบจริง ๆ เหลืออยู่เลย
  place(9, (st) => { st.can = true; }, true);
  place(10, (st) => { st.shield = true; }, true);
  place(10, (st) => { st.magnet = true; }, true);
  // กุ้งเขียนทับเม็ดขนมใน spawnChunk จึงไม่วางซ้อนท่อนเดียวกัน จะได้ได้ของครบทั้งสองอย่าง
  place(10, (st) => { if (!st.kibble) st.shrimp = true; });
}

// ─────────────────────────────────────────────────────────────
// ลำดับท่อนของแต่ละด่านอยู่ใน stages.js ไม่ได้อยู่ที่นี่
// ไฟล์นี้รู้แค่ "วิธีสร้างท่อน" ส่วน "จะสร้างท่อนไหนตามลำดับใด" เป็นเรื่องของด่าน
// แยกกันแบบนี้เพื่อให้เพิ่มด่านใหม่ได้โดยไม่ต้องแตะไฟล์นี้เลย
//
// รูปแบบของแต่ละรายการใน route:
//   p       = ดัชนีแพตเทิร์นใน PATTERNS
//   kibble  = 'cluster' | 'alternate' ใส่เม็ดกลมแบบไหน
//   shrimp  = วางกุ้งทอง (ทับ kibble ถ้าใส่พร้อมกัน)
//   shield  = วางโล่กลางท่อน
//   magnet  = วางแม่เหล็ก
// ─────────────────────────────────────────────────────────────
/** เก็บเฉพาะของที่ผ่านเงื่อนไข โดยไม่สร้าง array ใหม่ (ลำดับเดิม) — ใช้กับ cull() ที่ทำทุกเฟรม */
function keepIf(arr, ok) {
  let w = 0;
  for (let i = 0; i < arr.length; i++) { const v = arr[i]; if (ok(v)) arr[w++] = v; }
  arr.length = w;
  return arr;
}

export class Level {
  constructor(route = []) {
    this.route = route;
    // Game เป็นคนบอกว่าตัวอักษรถัดไปคือตัวไหน คืน null = ไม่ต้องวาง
    this.nextLetter = () => null;
    this.reset();
  }

  /**
   * ทุกกองของที่แรงดูดจับได้ — จุดเดียวที่ต้องแก้เวลาเพิ่มไอเทมชนิดใหม่
   *
   * ก่อนหน้านี้ฝั่งเกมไล่ชื่อกองเอง (fishes กับ letters) ซึ่งแปลว่าทุกครั้ง
   * ที่เพิ่มไอเทมใหม่ ต้องไปนึกออกเองว่าต้องกลับมาเติมชื่อตรงนั้นด้วย
   * ย้ายมาไว้ที่นี่แล้วของใหม่จะถูกดูดตามไปเองโดยอัตโนมัติ
   */
  get pullables() {
    return [
      this.fishes, this.letters, this.nips, this.cans,
      this.magnets, this.shields, this.potions,
    ];
  }

  /**
   * สลับไปลำดับท่อนของด่านย่อยถัดไป "กลางตา" โดยไม่ล้างของที่วางไว้แล้ว
   *
   * ห้ามใช้ reset() แทน — reset ล้างสิ่งกีดขวาง อาหาร และหลุมทิ้งทั้งหมด
   * ซึ่งกลางตาแปลว่าของที่แมวกำลังวิ่งเข้าหาจะหายวับต่อหน้า
   * ท่อนที่วางล่วงหน้าไปแล้วต้องอยู่ต่อจนวิ่งผ่านไปเอง ท่อนใหม่ค่อยเป็นของด่านใหม่
   *
   * chunkIndex กลับไปนับหนึ่งใหม่ ด่านใหม่จึงเริ่มจากท่อนอุ่นเครื่องของตัวเอง
   * ไม่ใช่โผล่กลางช่วงพีคของด่านก่อนหน้า
   */
  switchRoute(route, theme, loop = true) {
    if (!route || !route.length) return;
    this.route = route;
    this.theme = theme;
    this.loop = loop;
    this.chunkIndex = 0;
    this.beginRoute();
  }

  /**
   * จดไว้ว่าลำดับชุดนี้เริ่มที่พิกัดไหนและจบที่ไหน
   *
   * ระยะปลายทางคำนวณจากความกว้างจริงของทุกท่อนในลำดับ (ท่อนยาว ๆ ประกาศ width เอง)
   * ไม่ได้เดาจากจำนวนท่อน × ความกว้างมาตรฐาน — ครัวกลางคืนมีท่อน 2280 กับ 1368 ปนกันอยู่
   * หลอดระยะบน HUD อ่านค่าคู่นี้ ด่านที่จบตามลำดับท่อนจึงมีหลอดที่ตรงกับของจริง
   */
  beginRoute() {
    this.routeFrom = this.nextChunkX;
    if (this.loop) { this.routeTo = null; return; }
    let w = 0;
    for (const step of this.route) {
      const c = step.fn ? step.fn(0) : PATTERNS[step.p](0);
      w += c.width || chunkW;
    }
    this.routeTo = this.routeFrom + w;
  }

  /** ปูครบทุกท่อนของลำดับที่เขียนไว้เองแล้ว — ด่านนี้พอแล้ว ไม่มีท่อนต่อ */
  get routeDone() {
    return !this.loop && this.chunkIndex >= this.route.length;
  }

  /** ช่วงระยะของลำดับชุดนี้ — null = ด่านที่วิ่งวนไม่รู้จบ (วัดความคืบหน้าด้วยเวลาแทน) */
  get routeSpan() {
    return this.routeTo === null ? null : { from: this.routeFrom, to: this.routeTo };
  }


  /**
   * ลำดับท่อนของฉากหนึ่ง — ด่านที่ประกาศ pool ไว้จะได้เส้นทางสุ่มใหม่ทุกครั้ง
   * ส่วนด่านที่ยังเขียน route มือไว้ก็ใช้ของเดิมต่อไปเหมือนเดิมทุกประการ
   *
   * แยกเป็นเมธอดเพราะทั้ง reset() (ฉากแรกของตา) และ switchRoute() (ฉากถัดไป)
   * ต้องถามคำถามเดียวกันว่า "ด่านนี้ใช้เส้นทางแบบไหน"
   */
  static routeFor(stage) {
    return stage.pool ? composeRoute(stage.pool, stage.segments || 20) : stage.route;
  }

  /**
   * ด่านนี้วนลำดับท่อนซ้ำได้ไหม
   *
   * ด่านที่ประกาศ pool = สุ่มลำดับใหม่ทุกตา ไม่มี "ท่อนสุดท้าย" ที่ตั้งใจไว้
   * วนซ้ำได้เรื่อย ๆ ตามแบบ endless runner เหมือนเดิมทุกประการ
   *
   * ด่านที่เขียน route เองคือด่านที่ออกแบบลำดับและจุดจบไว้แล้ว (ครัวกลางคืนเป็นด่านแรก)
   * วิ่งครบลำดับ = จบด่าน ต้องพาไปฉากถัดไป ไม่ใช่ย้อนกลับไปเจอท่อนแรกอีกรอบ
   */
  static loops(stage) {
    return !!stage.pool;
  }

  /** ส่ง route ใหม่เข้ามาเมื่อเปลี่ยนด่าน ไม่ส่งก็ใช้ของเดิม */
  reset(route, theme, loop = true) {
    if (route) this.route = route;
    if (theme) this.theme = theme;
    this.loop = loop;
    this.obstacles = [];
    this.fishes = [];
    this.pits = [];
    this.shields = [];
    this.potions = [];
    this.magnets = [];
    this.letters = [];
    this.nips = [];
    this.cans = [];          // อาหารกระป๋อง กินแล้วตัวโต
    this.boxes = [];         // กล่องน้องแมว — มีได้ไม่เกินหนึ่งใบต่อรอบ
    this.fallers = [];       // ของร่วงจากเพดาน เป็นอันตราย ไม่ใช่ของเก็บ
    this.hazards = [];       // อันตรายที่ขยับได้ (ไฟ / ผึ้ง / ลูกบอล)
    this.plats = [];         // พื้นเหยียบได้ — เนินกับพื้นลอย (ดู footing)
    this.nextChunkX = 900;   // เว้นที่ว่างตอนเริ่มเกม
    this.chunkIndex = 0;
    this.beginRoute();
  }

  /**
   * ล้างด่านทิ้งแล้วเริ่มปูใหม่จากพิกัดที่กำหนด
   *
   * ต่างจาก reset() ตรงที่ reset() ตรึง nextChunkX ไว้ที่ 900 เสมอ
   * ซึ่งถูกเฉพาะตอนเปิดเกมที่กล้องอยู่ที่ 0 ใช้กลางเกมไม่ได้เพราะกล้องไปไกลแล้ว
   *
   * ใช้ตอนปลาพาลงมาส่งหลังจบโบนัส — ระหว่างลอยอยู่บนฟ้ากล้องวิ่งไปไกลมาก
   * โดยไม่มีใครสร้างด่านรอไว้ ตรงนี้จึงเป็นจุดที่ปูใหม่ทั้งหมดได้อย่างสะอาด
   */
  restartAt(x, route, theme, loop = true) {
    this.reset(route, theme, loop);
    this.nextChunkX = x;
    this.beginRoute();       // reset() จดไว้ตอน nextChunkX ยังเป็น 900 ต้องจดใหม่จากพิกัดจริง
  }


  spawnChunk() {
    if (!this.route.length) return false;   // ยังไม่ได้ตั้งด่าน อย่าสร้างอะไรทั้งนั้น

    // ── จบลำดับแล้วทำยังไง ──
    // ด่านสุ่ม: วนกลับไปท่อนแรก เส้นทางเหมือนเดิมทุกรอบ ผู้เล่นจำได้และทำสถิติแข่งกับตัวเองได้
    // ด่านที่เขียนลำดับเอง: ไม่ปูต่อ แล้วบอกผู้เรียกว่า "หมดแล้ว" (ดู ensureAhead / Game.updateScene)
    // Game จะเริ่มทางเข้าด่านถัดไปต่อจากท่อนสุดท้ายพอดี ไม่มีท่อนซ้ำมาคั่นตรงกลาง
    if (this.chunkIndex >= this.route.length) {
      if (!this.loop) return false;
      this.chunkIndex = 0;
    }
    const step = this.route[this.chunkIndex];

    // step.fn = ท่อนที่มากับทางเข้าด่าน (gates.js) ไม่ได้อยู่ในคลัง PATTERNS ที่สุ่มได้
    const c = step.fn ? step.fn(this.nextChunkX) : PATTERNS[step.p](this.nextChunkX);
    // แพตเทิร์นยาว ๆ ประกาศ width เองได้ ไม่งั้นเนื้อหาจะล้นไปทับท่อนถัดไป
    // แล้วขยายท่อนตาม MAP_SPREAD (แทรกที่ว่างเฉพาะช่วงวิ่งโล่ง ไม่ยืดของ) — ต้องทำก่อนโรยของพิเศษ
    const w = spreadChunk(c, this.nextChunkX, c.width || chunkW);

    // กุ้งมาก่อนเม็ดกลมเสมอ ท่อนที่มีกุ้งแล้วจะไม่ใส่เม็ดกลมทับ
    // ไม่งั้นของเด่นสองอย่างอยู่ในแนวเดียวกันแล้วแย่งสายตากันเอง
    if (step.shrimp) c.fish = makeShrimp(c.fish);   // คืน array ใหม่ที่ตัดเม็ดใกล้กุ้งออกแล้ว
    else if (step.kibble) makeKibble(c.fish, step.kibble);
    // ลดความแน่นของกินหลังใส่ของพิเศษแล้ว — ของพิเศษจะได้กันที่ของตัวเองไว้ก่อน (ดู FOOD_SPACING)
    c.fish = thinFood(c.fish);

    // ติดธีมไว้กับชิ้นตั้งแต่ตอนเกิด ไม่ใช่ให้ตอนวาดไปอ่านธีมของด่านปัจจุบัน
    // ชิ้นที่เกิดก่อนเปลี่ยนฉากจึงยังเป็นหน้าตาของฉากเดิมจนวิ่งผ่านไปเอง
    if (this.theme) for (const o of c.obs) o.theme = this.theme;

    this.obstacles.push(...c.obs);
    this.pits.push(...c.pit);
    this.fishes.push(...c.fish);

    if (step.shield && !RETIRED_PICKUPS.has('shield')) {
      this.shields.push({
        x: this.nextChunkX + w / 2,
        y: SHIELD.y,
        r: SHIELD.r,
        got: false,
      });
    }

    // ต้องเรียกหลัง push obstacles/pits/fishes แล้วเท่านั้น
    // ไม่งั้น spawnMagnet จะหาที่โล่งจากข้อมูลที่ยังว่างอยู่แล้วได้จุดผิด
    // ── ของพิเศษที่ตัวท่อนวางเอง ──
    // ต่างจากของประจำแมพ (scene.faller / scene.hazard) ตรงที่ตัวจับเวลาไม่ได้เป็นคนเลือกจุด
    // แต่คนออกแบบท่อนเลือกเอง ใช้ตอนอยากได้จังหวะเฉพาะ เช่นผึ้งลอยรออยู่ตรงปลายโค้งพอดี
    // พิกัดเป็นพิกัดโลกเหมือนของอย่างอื่นในท่อน เพราะแพตเทิร์นรับ x ของท่อนไปแล้ว
    if (c.fallers) for (const f of c.fallers) this.addFaller(f.x, f.warn, true);
    if (c.hazards) for (const h of c.hazards) this.addHazard(h.kind, h.x, true, h.phase);
    // พื้นเหยียบของท่อน — ต้องมาก่อนของอย่างอื่นในเฟรมเดียวกัน ไม่งั้นเฟรมแรกที่ท่อน
    // โผล่เข้าจอจะยังไม่มีผิวให้ยืน แมวที่กำลังลอยอยู่เหนือมันพอดีจะร่วงทะลุ
    if (c.plats) this.plats.push(...c.plats);

    // ไอเท็มที่ท่อนวางเอง — ต่างจาก step.magnet/letter ที่ให้ระบบหาที่โล่งให้
    if (c.pickups) for (const p of c.pickups) this.addPickup(p.kind, p.x);

    if (step.magnet && !RETIRED_PICKUPS.has('magnet')) this.spawnMagnet(this.nextChunkX, w);
    if (step.letter && !RETIRED_PICKUPS.has('letter')) this.spawnLetter(this.nextChunkX, w);
    if (step.nip && !RETIRED_PICKUPS.has('nip')) this.spawnNip(this.nextChunkX, w);
    if (step.can && !RETIRED_PICKUPS.has('can')) this.spawnCan(this.nextChunkX, w);

    this.nextChunkX += w;
    this.chunkIndex++;
    return true;
  }

  /** เติมท่อนล่วงหน้าเสมอ ไม่ให้ผู้เล่นวิ่งไปเจอที่ว่าง */
  ensureAhead(camera) {
    // กันลูปไม่รู้จบ: spawnChunk คืน false เมื่อไม่มีอะไรให้ปูแล้ว
    // (ยังไม่ได้ตั้งด่าน หรือด่านที่เขียนลำดับเองวิ่งครบแล้ว) ซึ่งแปลว่า nextChunkX ไม่ขยับ
    while (this.nextChunkX < camera + VIEW.W + chunkW) {
      if (!this.spawnChunk()) break;
    }
  }

  /**
   * วางขวดพลังลงบนจุดโล่งจุดแรกที่เจอนับจาก fromX
   * ต้องเรียกหลัง ensureAhead() เท่านั้น ไม่งั้นจะไปเช็คพื้นที่ที่ยังไม่ถูกสร้าง
   * แล้วได้จุด "โล่ง" ปลอม ๆ ที่พอวิ่งถึงจริงกลับมีหนามอยู่
   */
  spawnPotion(fromX) {
    if (RETIRED_PICKUPS.has('potion')) return;   // เลิกใช้ (แมวเก้าชีวิตไม่มีหลอดพลัง)
    const limit = Math.min(fromX + chunkW, this.knownTo);
    for (let x = fromX; x < limit; x += 24) {
      if (this.isClearSpot(x)) {
        this.potions.push({ x, y: POTION.y, got: false });
        return;
      }
    }
    // ด่านแน่นจนไม่มีจุดโล่งเลย — ยังต้องให้ขวด ไม่งั้นผู้เล่นตายโดยไม่มีทางแก้
    this.potions.push({ x: limit, y: POTION.y, got: false });
  }

  /**
   * วางกล่องน้องแมวบนพื้นจุดโล่งจุดแรกนับจาก fromX — คืน true ถ้าวางได้
   * ต้องเป็นพื้นเรียบ ไม่ใช่บนเนิน/พื้นลอย และห่างหลุมกับสิ่งกีดขวาง
   * กล่องนี้หายาก ต้องวางในทางวิ่งธรรมดาที่ผ่านได้ง่าย ไม่ใช่ในจุดยาก
   * หาไม่เจอในท่อนนี้ = ไม่วาง (เกมจะลองใหม่ท่อนถัดไป)
   */
  spawnBox(fromX) {
    const limit = Math.min(fromX + chunkW, this.knownTo);
    for (let x = fromX; x < limit; x += 24) {
      if (!this.isClearSpot(x, 90)) continue;
      if (highestTop(this.plats, x - 40) !== null || highestTop(this.plats, x + 40) !== null) continue;
      this.boxes.push(PICKUPS.box.make(x));
      return true;
    }
    return false;
  }

  /**
   * ของร่วงจากเพดาน — ชิ้นส่วนใช้ซ้ำได้ทุกแมพ (คริสตัลถ้ำ / อุกกาบาต / น้ำแข็ง)
   *
   * มีสองช่วงเสมอ: เตือนก่อน แล้วค่อยร่วง
   * ช่วงเตือนวาดเงาบนพื้นให้เห็นว่าจะตกตรงไหน ผู้เล่นจึงมีเวลาขยับ
   * — ถ้าร่วงทันทีโดยไม่เตือน มันคือความตายที่หลบไม่ได้ ซึ่งผิดกฎ "ห้ามสร้างแพตเทิร์นที่หลบไม่ได้"
   *
   * ── ทำไมต้องเลี่ยงจุดที่อยู่ใต้คาน ──
   * ใต้คานผู้เล่น "ต้องหมอบ" ลุกไม่ได้ ถ้าหย่อนของร่วงลงตรงนั้นก็คือหลบไม่ได้เหมือนกัน
   * isClearSpot() เช็คให้แล้วว่าห่างจากคานและหลุมพอ จึงใช้ตัวเดียวกับที่วางขวดพลัง
   */
  spawnFaller(fromX, warnFrames) {
    const limit = Math.min(fromX + chunkW, this.knownTo);
    for (let x = fromX; x < limit; x += 24) {
      if (this.isClearSpot(x)) {
        this.addFaller(x, warnFrames);
        return;
      }
    }
    // ท่อนนี้แน่นจนไม่มีจุดปลอดภัย — ไม่หย่อนดีกว่าหย่อนลงจุดที่หลบไม่ได้
  }

  /**
   * หย่อนของร่วงลงพิกัดที่บอกมาเป๊ะ ๆ ไม่ต้องหาจุดให้
   * ใช้โดยท่อนที่ออกแบบเอง ซึ่งคนวางเลือกจุดไว้แล้วและเห็นผังทั้งท่อนตอนวาง
   * ความปลอดภัยยังมีให้อยู่: updateFallers กรองชิ้นที่ไปอยู่ใต้คานออกทุกเฟรม (ดู underBar)
   */
  addFaller(x, warnFrames = FALLER.warnFrames, hold = false) {
    this.fallers.push({
      x,
      y: -40,
      w: FALLER.w,
      h: FALLER.h,
      warn: warnFrames,   // นับถอยหลังช่วงเตือน 0 = เริ่มร่วง
      hold,               // true = รอให้เข้าจอก่อนถึงเริ่มนับ (ดู updateFallers)
      vy: 0,
      dead: false,
    });
  }

  /**
   * วางไอเท็มลงพิกัดที่ท่อนกำหนด (ดู PICKUPS)
   * ตัวอักษรไม่ได้ระบุตัวในท่อน — ใช้ "ตัวถัดไปที่ผู้เล่นยังไม่ได้เก็บ" เสมอเหมือนที่ระบบวางเอง
   * ไม่งั้นท่อนเดิมวนมาซ้ำจะได้ตัวอักษรตัวเดิมซ้ำจนเก็บครบคำไม่ได้
   */
  addPickup(kind, x) {
    const def = PICKUPS[kind];
    if (!def || RETIRED_PICKUPS.has(kind)) return;
    // กล่องน้องแมวที่ท่อนวางไว้ = "จุดที่กล่องจะไปตั้ง" ถ้ารอบนี้ได้เจอ
    // ไม่ได้เจอ (เกือบทุกรอบ) = ข้ามไปเฉย ๆ ไม่มีอะไรโผล่
    if (kind === 'box') {
      if (!this.wantBox || !this.wantBox()) return;
      this.boxes.push(def.make(x));
      if (this.boxPlaced) this.boxPlaced();
      return;
    }
    if (kind === 'letter') {
      const idx = this.nextLetter();
      if (idx === null) return;
      this[def.list].push(def.make(x, idx));
      return;
    }
    this[def.list].push(def.make(x));
  }

  /** เดินของร่วงหนึ่งเฟรม — คืน true ถ้ามีชิ้นไหนเพิ่งกระแทกพื้น (ไว้ให้เกมสั่นจอ) */
  updateFallers(dt, camera = Infinity) {
    // กติกาเดียวกับอันตราย — ของร่วงลงใต้คานคือจุดที่หลบไม่ได้ (ดู underBar)
    this.fallers = this.fallers.filter((f) => !this.underBar(f.x, f.w));
    let landed = false;
    for (const f of this.fallers) {
      // ── ของที่ท่อนวางเอง ต้องรอให้เข้าจอก่อนถึงเริ่มนับถอยหลัง ──
      // ท่อนถูกสร้างล่วงหน้าราวหนึ่งจอครึ่ง = ราว 190 เฟรมก่อนผู้เล่นวิ่งถึง
      // ถ้านับตั้งแต่ตอนเกิด (ช่วงเตือนมาตรฐาน 45 เฟรม) มันจะร่วงลงพื้นแล้วหายไป
      // ตั้งแต่ก่อนผู้เล่นเห็นด้วยซ้ำ ส่วนของประจำแมพเกิดที่ริมจอขวาอยู่แล้ว
      // กติกานี้จึงไม่เปลี่ยนจังหวะเดิมของมันเลย
      if (f.hold) {
        if (f.x > camera + VIEW.W) continue;
        f.hold = false;
      }
      if (f.warn > 0) { f.warn -= dt; continue; }
      f.vy += FALLER.gravity * dt;
      f.y += f.vy * dt;
      if (f.y + f.h >= GROUND_Y) {
        f.y = GROUND_Y - f.h;
        f.dead = true;
        landed = true;
      }
    }
    this.fallers = this.fallers.filter((f) => !f.dead);
    return landed;
  }

  /**
   * วางอันตรายที่ขยับได้หนึ่งชิ้น — ชิ้นส่วนกลางของครัว/สวน/ชายหาด
   *
   * วางเฉพาะจุดโล่งด้วยเหตุผลเดียวกับของร่วง: ถ้าไปซ้อนกับคานหรือหลุม
   * ผู้เล่นจะเจอสองอย่างพร้อมกันโดยมีทางออกเดียวซึ่งอาจไม่มีอยู่จริง
   */
  spawnHazard(kind, fromX, camera) {
    const limit = Math.min(fromX + chunkW, this.knownTo);
    for (let x = fromX; x < limit; x += 24) {
      if (!this.isClearSpot(x)) continue;

      // ลูกบอลเป็นชนิดเดียวที่ "เคลื่อนที่หลังเกิด" จุดโล่งตอนเกิดจึงไม่พอ
      // มันกลิ้งสวนมาเรื่อย ๆ ถ้าไปหยุดอยู่ใต้คานพอดี ผู้เล่นจะต้องหมอบ (ลุกไม่ได้)
      // แล้วโดนบอลชนโดยไม่มีทางเลี่ยง = แพตเทิร์นที่หลบไม่ได้ ซึ่งผิดกฎ
      // จึงต้องเช็คว่า "ทางที่มันจะกลิ้งผ่าน" โล่งด้วย ไม่ใช่แค่จุดที่มันเกิด
      if (kind === 'ball' && !this.isBallLaneClear(x, camera)) continue;

      this.addHazard(kind, x);
      return;
    }
  }

  /**
   * วางอันตรายลงพิกัดที่บอกมาเป๊ะ ๆ ไม่ต้องหาจุดให้ — คู่กับ addFaller
   *
   * preGuided = true สำหรับของที่ท่อนวางเอง: ห้ามระบบไปปูของกินนำทางทับ
   * เพราะคนออกแบบวางของกินไว้เองแล้ว และสิ่งที่เห็นในเครื่องมือต้องเท่ากับสิ่งที่ได้ในเกม
   * (ดู guideHazard ซึ่งเก็บของกินในเขตอันตรายออกแล้วปูเส้นใหม่แทน)
   */
  addHazard(kind, x, authored = false, phase = undefined) {
    if (kind === 'bee') {
      const b = HAZARD.bee;
      this.hazards.push({
        kind, x, w: b.w, h: b.h,
        // เฟสแกว่งไม่ตรงกันทุกตัว — ยกเว้นตัวที่ท่อนกำหนดเฟสมา
        // คนออกแบบจูนจังหวะผึ้งกับจุดกดไว้แล้ว ถ้าสุ่มใหม่ในเกม ที่ทดสอบไว้ก็ไม่มีความหมาย
        t: phase === undefined ? Math.random() * Math.PI * 2 : phase,
        y: b.midY,
        guided: authored,
      });
    } else if (kind === 'ball') {
      const b = HAZARD.ball;
      this.hazards.push({
        kind, x, w: b.r * 2, h: b.r * 2, y: GROUND_Y - b.r * 2, spin: 0,
        guided: authored,
        hold: authored,   // ยังไม่กลิ้งจนกว่าจะเข้าจอ (ดู updateHazards)
      });
    } else if (kind === 'geyser') {
      const b = HAZARD.geyser;
      this.hazards.push({ kind, x, w: b.w, h: b.base, y: GROUND_Y - b.base, t: phase || 0, k: 0, bubble: 0, guided: true });
    }
  }

  /**
   * ปูของกินให้ "อ่านออกว่าต้องทำอะไร" กับของอันตรายชิ้นที่เพิ่งวาง
   *
   * ── ทำไมของอันตรายถึงไม่มีของกินนำทางมาแต่แรก ──
   * ของกินถูกปูตอนสร้างท่อน ซึ่งรู้จักแค่หนาม คาน หลุม ที่อยู่ในท่อนนั้น
   * ส่วนของอันตรายถูกวางทีหลังด้วยตัวจับเวลาคนละตัว มันจึงมาโผล่บนทางที่ปูของกิน
   * ไว้เรียบร้อยแล้ว โดยไม่มีอะไรบอกผู้เล่นว่าตรงนี้ต้องกระโดดหรือต้องหมอบ
   *
   * ── สองอย่างที่ทำ ──
   * 1. เก็บของกินที่ไปนอนอยู่ในเขตอันตรายออก — ของกินที่ล่อให้วิ่งเข้าไปเจ็บ
   *    แย่กว่าไม่มีของกินเลย เพราะผู้เล่นเชื่อของกินเป็นเส้นนำสายตาอยู่แล้ว
   * 2. ปูเส้นใหม่ตามทางที่ปลอดภัยของภัยชนิดนั้น
   */
  guideHazard(h, camera) {
    if (!h) return;

    // ── กติกาข้อเดียวที่ทั้งสามชนิดต้องเคารพ ──
    // ห้ามเก็บของกินออกถ้าไม่ได้ปูเส้นใหม่แทน
    // ตอนแรกเขียนเป็นเก็บออกก่อนแล้วค่อยลองปู ผลคือหลายกรณีปูไม่สำเร็จ
    // ผู้เล่นเลยเสียของกินฟรีโดยไม่ได้อะไรกลับมา (วัดแล้ว: หายไปสุทธิถึง 9 เม็ด)
    // สร้างเส้นให้เสร็จก่อน ถ้าเส้นใช้ไม่ได้ก็ไม่แตะอะไรเลย

    if (h.kind === 'bee') {
      // ผึ้งแกว่งขึ้นลง แต่ใต้ท้องเหลือช่องให้หมอบลอดเสมอ (ดู HAZARD.bee)
      // เส้นเตี้ยยาว ๆ ใต้ผึ้ง = บอกว่า "หมอบตรงนี้" และเห็นได้ก่อนถึงตัว
      const gap = 34, n = 11;
      const start = h.x + h.w / 2 - ((n - 1) * gap) / 2;
      const line = [];
      for (let i = 0; i < n; i++) {
        const fx = start + i * gap;
        if (this.isClearSpot(fx, 24)) line.push(...fishLow(fx, 1, 0));
      }
      if (line.length < 4) return;                 // สั้นเกินกว่าจะอ่านเป็นเส้นนำทาง
      this.clearFishIn({
        x: h.x - 150, w: h.w + 300,
        top: HAZARD.bee.midY - HAZARD.bee.amp - 10, bot: 300,
      });
      this.fishes.push(...line);
      return;
    }

    if (h.kind === 'ball') {
      // ลูกบอลกลิ้งสวนมา จุดที่จะเจอกันคำนวณได้จากความเร็วสองฝ่าย
      // วางส่วนโค้งให้จุดสูงสุดตรงจุดนั้นพอดี เม็ดแรกจึงเป็นสัญญาณบอกจังหวะกดในตัว
      const playerX = camera + PLAYER_X;
      const closing = SPEED.run + HAZARD.ball.speed;
      const meetX = playerX + SPEED.run * ((h.x - playerX) / closing);
      const start = meetX - JUMP_PEAK;
      if (start < playerX + JUMP_SPAN) return;     // ใกล้เกินกว่าจะอ่านทัน
      if (!this.spanClear(start, JUMP_SPAN, 24)) return;

      // เก็บออกเฉพาะเม็ดเตี้ยรอบ "จุดที่จะเจอกัน" ซึ่งเป็นเม็ดที่ล่อให้วิ่งไปชนบอล
      // ไม่กวาดทั้งช่วงโค้ง ไม่งั้นของกินหายเป็นแถบโดยได้กลับมาแค่ห้าเม็ด
      this.clearFishIn({ x: meetX - 70, w: 140, top: 240, bot: GROUND_Y });
      this.fishes.push(...fishJump(start, 5));
    }
  }

  /** เก็บของกินที่อยู่ในกรอบนี้ออก — ใช้กันไม่ให้ของกินล่อเข้าไปในเขตอันตราย */
  clearFishIn(b) {
    this.fishes = this.fishes.filter(
      (f) => !(f.x > b.x && f.x < b.x + b.w && f.y > b.top && f.y < b.bot)
    );
  }

  /**
   * ช่วง x นี้โล่งตลอดหรือไม่ — เช็คเป็นช่วง ไม่ใช่จุดเดียว
   *
   * pad ตั้งเองได้ ค่าปริยายของ isClearSpot คือระยะเผื่อของ "ขวดพลัง" ซึ่งกว้างมาก
   * เพราะขวดต้องเก็บได้ระหว่างวิ่งผ่านโดยไม่ต้องเล็ง ส่วนเส้นของกินนำทางไม่ต้องการ
   * ระยะเผื่อขนาดนั้น ใช้ค่าเดิมแล้วเกือบทุกเส้นจะถูกปฏิเสธทั้งเส้น
   */
  spanClear(x, w, pad) {
    for (let p = x; p <= x + w; p += 24) if (!this.isClearSpot(p, pad)) return false;
    return true;
  }

  /**
   * ทางที่ลูกบอลจะกลิ้งผ่านก่อนเจอผู้เล่น โล่งตลอดหรือไม่
   *
   * ── ทำไมต้องคำนวณจากจุดเกิดจริง ไม่ใช่ค่าคงที่ ──
   * spawnHazard ไล่หาจุดโล่งไปทางขวาเรื่อย ๆ จุดเกิดจริงจึงเลื่อนออกไปได้ไกล
   * ยิ่งเกิดไกล ยิ่งใช้เวลานานกว่าจะเจอผู้เล่น และยิ่งกลิ้งได้ไกลขึ้นตาม
   * ถ้าใช้ระยะตายตัวจะตรวจไม่ครบ แล้วมีบอลหลุดไปติดใต้คานอยู่ดี
   *
   *   เวลาที่ใช้จนเจอกัน = ระยะห่าง / (ความเร็วฉาก + ความเร็วบอล)
   *   ระยะที่บอลกลิ้งเอง = เวลานั้น x ความเร็วบอล
   */
  isBallLaneClear(x, camera) {
    const px = camera + PLAYER_X;
    const roll = ((x - px) / (SPEED.run + HAZARD.ball.speed)) * HAZARD.ball.speed;
    // เผื่อความกว้างของบอลกับคาน เพราะ isClearSpot ตรวจทีละจุด ไม่ได้ตรวจทั้งกล่อง
    const lane = roll + HAZARD.ball.r * 2 + 60;
    for (let d = 0; d <= lane; d += 20) {
      if (!this.isClearSpot(x - d)) return false;
    }
    return true;
  }

  /**
   * ตาข่ายกันจุดที่หลบไม่ได้ — คืนค่าจริงถ้าช่วง x นี้อยู่ใต้คาน
   *
   * ── ทำไมต้องเช็คซ้ำทุกเฟรม ทั้งที่ตอนวางก็เช็คแล้ว ──
   * ตอนวางเช็คด้วย isClearSpot() ซึ่งถูกต้อง ณ เวลานั้น แต่วัดจริงแล้วยังมี
   * ราว 2% ที่ของถูกวางบนที่โล่ง แล้วมีคานมาอยู่ตรงนั้นทีหลัง
   * (ยังไม่ได้ไล่หาต้นเหตุที่แน่ชัด — ดูบันทึกการวัดในการสนทนา)
   *
   * ใต้คานผู้เล่นต้องหมอบและลุกไม่ได้ ส่วนของร่วงกับอันตรายชนแมวที่หมอบอยู่
   * = ไม่มีท่าไหนรอด การเช็คซ้ำตรงนี้จึงรับประกันกฎ "ห้ามมีแพตเทิร์นที่หลบไม่ได้"
   * ได้โดยไม่ต้องรู้ว่าต้นเหตุมาจากไหน ซึ่งสำคัญกว่าการรู้สาเหตุ
   *
   * ราคาถูกมาก: ของพวกนี้มีอยู่ไม่กี่ชิ้นต่อเฟรม และคานก็มีไม่กี่อันในจอ
   */
  underBar(x, w) {
    return this.obstacles.some(
      (o) => isLowObstacle(o) && x < o.x + o.w && o.x < x + w
    );
  }

  /**
   * ช่วง x นี้มีของที่ "ต้องกระโดดข้าม" อยู่ไหม (หนาม/ลัง/หลุม)
   *
   * ใช้คู่กับ underBar เพื่อคุมกฎเดียวกันจากอีกด้าน:
   * ของที่บังคับให้หมอบ (ไฟเพดาน) ห้ามไปคร่อมของที่บังคับให้กระโดด
   * ไม่งั้นก็คือจุดที่ไม่มีท่าไหนรอดเหมือนกัน แค่สลับฝั่งกัน
   */
  hasSolid(x, w) {
    const hit = (o) => x < o.x + o.w && o.x < x + w;
    return this.obstacles.some((o) => !isLowObstacle(o) && hit(o)) || this.pits.some(hit);
  }

  /** เดินอันตรายที่ขยับได้หนึ่งเฟรม แล้วทิ้งชิ้นที่พ้นจอไปแล้ว */
  updateHazards(dt, camera) {
    for (const h of this.hazards) {
      // ชิ้นที่โดนพุ่งชนไปแล้ว ปลิวด้วยแรงที่ได้รับ (เดินฟิสิกส์ที่ game.js)
      // ไม่ต้องเดินท่าประจำตัวอีก ไม่งั้นผึ้งจะยังแกว่งอยู่ทั้งที่กำลังปลิว
      if (h.smashed) continue;
      if (h.kind === 'bee') {
        const b = HAZARD.bee;
        h.t += b.speed * dt;
        h.y = b.midY + Math.sin(h.t) * b.amp;
      } else if (h.kind === 'geyser') stepGeyser(h, camera);
      else if (h.kind === 'ball') {
        // เหตุผลเดียวกับของร่วงที่ท่อนวางเอง — ถ้าเริ่มกลิ้งตั้งแต่ตอนเกิด
        // กว่าผู้เล่นจะมาถึงมันจะเลยจุดที่คนออกแบบวางไว้ไปแล้วราว 450px
        if (h.hold) {
          if (h.x > camera + VIEW.W) continue;
          h.hold = false;
        }
        h.x -= HAZARD.ball.speed * dt;   // กลิ้งสวนทางที่แมววิ่ง
        h.spin -= 0.12 * dt;
        // ── เก็บของกินเตี้ยที่ลูกบอลกำลังจะกลิ้งทับ ──
        // ลูกบอลเดินทางข้ามด่านทั้งเส้น ต่างจากผึ้งกับไฟที่อยู่กับที่
        // เก็บทีเดียวตอนเกิดจึงไม่พอ มันจะไปทับเส้นของกินที่ปูไว้ก่อนแล้วเรื่อย ๆ
        // กลายเป็นแถวของกินที่ชี้ตรงเข้าหาลูกบอลพอดี ซึ่งตรงข้ามกับการนำทาง
        //
        // ทำเฉพาะตอนอยู่ในระยะตัดสินใจ (ราวหนึ่งช่วงกระโดดครึ่ง) ไม่ใช่ตลอดทาง
        // ถ้าเก็บตลอดทางที่มันกลิ้ง จะกินของกินไปราวสี่สิบเม็ดต่อลูก
        // ซึ่งเป็นของที่ผู้เล่นเก็บได้จริงหลังกระโดดข้ามไปแล้ว
        if (h.x - (camera + PLAYER_X) < 300) {
          this.clearFishIn({ x: h.x - 30, w: h.w + 60, top: 250, bot: GROUND_Y });
        }
      }
    }
    // ── ปูของกินนำทางตอนที่ของอันตราย "เข้ามาใกล้พอ" ──
    // เคยปูตอนวางของอันตราย ซึ่งเร็วเกินไป: ของอันตรายถูกวางล้ำหน้าเขตที่สร้างแล้ว
    // ตอนนั้นตรงนั้นยังไม่มีของกินให้เก็บออก และท่อนที่สร้างตามมาทีหลังก็ปูของกิน
    // ของตัวเองทับเส้นที่เพิ่งวางไปจนหมด (วัดแล้ว: ผึ้ง 2 ตัว ได้เส้นนำทาง 0 ตัว)
    //
    // รอให้เข้ามาในระยะหนึ่งจอครึ่งก่อน ตรงนั้นถูกสร้างเสร็จแน่นอนแล้ว
    // และยังไกลพอที่ผู้เล่นจะเห็นเส้นก่อนถึงตัว
    for (const h of this.hazards) {
      if (h.guided || h.smashed) continue;
      if (h.x > camera + VIEW.W * 1.5) continue;
      h.guided = true;
      this.guideHazard(h, camera);
    }

    // ทิ้งชิ้นที่ไปอยู่ใต้คาน (ดู underBar) ก่อนกรองเรื่องพ้นจอตามปกติ
    this.hazards = this.hazards.filter((h) => {
      // ชิ้นที่โดนชนไม่ต้องผ่านกฎเรื่องคาน/หนามอีก มันไม่ใช่ภัยแล้ว
      if (h.smashed) return h.life > 0 && h.y < VIEW.H + 180;
      if (this.underBar(h.x, h.w)) return false;            // ไปอยู่ใต้คาน
      return true;
    });
    // ชิ้นที่ปลิวไปข้างหน้าได้ ต้องไม่โดนเส้นตัดท้ายจอเหมือนของที่อยู่กับที่
    this.hazards = this.hazards.filter((h) => h.smashed || h.x + h.w > camera - 120);
  }

  /**
   * กล่องชนของอันตรายชิ้นหนึ่ง — คืน null ถ้าชิ้นนั้นไม่เป็นภัยแล้ว
   * แยกเป็นเมธอดของตัวเอง เพราะฝั่งเกมต้องถามคำถามนี้ทุกเฟรม และกฎว่า
   * "ชิ้นไหนยังเป็นภัย" เป็นเรื่องของด่าน ไม่ใช่ของตัวเกม
   */
  hazardBox(h) {
    if (h.smashed) return null;                       // โดนพุ่งชนไปแล้ว ไม่เป็นภัยอีก
    return { x: h.x, y: h.y, w: h.w, h: h.h };
  }

  /** จุดที่ห่างจากหนาม คาน และหลุมพอที่จะกระโดดเก็บได้โดยไม่โดนอะไร */
  /**
   * ขอบขวาสุดที่ตอบได้จริงว่า "ตรงนั้นมีอะไรอยู่บ้าง"
   *
   * ── ทำไมต้องมีตัวนี้ ──
   * isClearSpot() ตอบจาก this.obstacles กับ this.pits ซึ่งมีเฉพาะของที่ถูกวางแล้ว
   * เลยจุด nextChunkX ออกไปคือพื้นที่ที่ยังไม่ได้สร้าง มันจึงตอบว่า "โล่ง" เสมอ
   * ทั้งที่ความจริงคือ "ยังไม่รู้" — สองอย่างนี้ต่างกันมาก
   *
   * ตัวที่ไปหาที่ว่างไกล ๆ (ขวดพลัง/ของร่วง/อันตราย) สแกนล้ำเขตนี้ไป 80-120px
   * ของจึงไปลงในที่ว่างปลอม แล้วพอท่อนถัดไปถูกสร้างทับตรงนั้น ก็ได้คานคร่อม
   * ของร่วงพอดี = ต้องหมอบแต่มีของหล่นใส่ ซึ่งหลบไม่ได้ (เจอจริงจากการทดสอบ)
   */
  get knownTo() {
    return this.nextChunkX;
  }

  isClearSpot(x, pad = POTION.clearance) {
    const near = (ox, ow) => x + pad > ox && x - pad < ox + ow;
    return (
      !this.pits.some((p) => near(p.x, p.w)) &&
      !this.obstacles.some((o) => near(o.x, o.w))
    );
  }

  /**
   * วางแม่เหล็กในท่อนที่เพิ่งสร้าง
   *
   * เดิมวางที่ 45% ของท่อนตายตัว ซึ่งพังได้สองแบบ:
   *   - ไปจมอยู่กลางกล่องลังซ้อนสามชั้น (กินพื้นที่ y 188-320 คร่อมระดับ 228 พอดี)
   *   - ไปลอยเหนือหลุม ต้องกระโดดข้ามหลุมพร้อมเก็บในจังหวะเดียว
   *
   * ตอนนี้ไล่หาทุกจุดที่พ้นสิ่งกีดขวางก่อน แล้วเลือกจุดที่ "ห่างจากปลามากที่สุด"
   * เพื่อไม่ให้ไปทับแนวปลาที่จัดเรียงไว้แล้ว
   */
  spawnMagnet(from, w) {
    // กรองปลาเฉพาะในท่อนนี้ก่อน ไม่งั้นต้องวนทั้งด่านซึ่งโตขึ้นเรื่อย ๆ
    const local = this.fishes.filter((f) => f.x > from && f.x < from + w);

    let best = null;
    for (let x = from + 90; x < from + w - 90; x += 20) {
      if (!this.isClearSpot(x, MAGNET.clearance)) continue;
      let nearest = Infinity;
      for (const f of local) {
        const d = Math.hypot(f.x - x, f.y - MAGNET.y);
        if (d < nearest) nearest = d;
      }
      if (!best || nearest > best.nearest) best = { x, nearest };
    }

    // ท่อนแน่นจนไม่มีที่โล่งเลยก็ไม่ต้องมีแม่เหล็กท่อนนี้ ดีกว่าวางทับของอื่น
    if (best) {
      this.magnets.push({ x: best.x, y: MAGNET.y, r: MAGNET.r, got: false });
    }
  }

  /**
   * วางตัวอักษรหนึ่งตัวในท่อน
   *
   * ดัชนีตัวอักษรมาจาก nextLetter() ที่ Game ส่งเข้ามา ไม่ได้นับเองในนี้
   * เพราะ "ตัวถัดไปที่ต้องเก็บ" เป็นข้อมูลของรอบเล่น ไม่ใช่ของด่าน
   * ถ้านับเองจะเดินหน้าเรื่อย ๆ แม้ผู้เล่นเก็บไม่ทัน แล้วเก็บครบไม่ได้เลย
   */
  /** ต้นหญ้าแมว — หาที่โล่งเหมือนแม่เหล็ก แต่เริ่มไล่จากคนละจุดกันไม่ให้ทับกัน */
  spawnNip(from, w) {
    for (let x = from + 200; x < from + w - 100; x += 20) {
      if (!this.isClearSpot(x, SPEEDUP.clearance)) continue;
      this.nips.push({ x, y: SPEEDUP.y, r: SPEEDUP.r, got: false });
      return;
    }
  }

  /**
   * อาหารกระป๋อง — วิธีหาที่เหมือนต้นหญ้าแมว แต่ไล่จากท้ายท่อนเข้ามา
   *
   * ไล่คนละทิศกับ spawnNip เพราะสองอย่างนี้ลงท่อนเดียวกันได้ (ทุก 7 กับทุก 9
   * ไปตรงกันเป็นระยะ) ถ้าไล่จากหัวท่อนเหมือนกันทั้งคู่ มันจะเจอที่โล่งจุดแรก
   * ที่เดียวกันแล้ววางทับกันสนิทจนเหลือให้เห็นแค่ชิ้นเดียว
   */
  spawnCan(from, w) {
    for (let x = from + w - 140; x > from + 180; x -= 20) {
      if (!this.isClearSpot(x, BIGCAN.clearance)) continue;
      // อย่าไปนั่งทับต้นหญ้าแมวที่เพิ่งวางในท่อนเดียวกัน
      if (this.nips.some((n) => Math.abs(n.x - x) < BIGCAN.clearance)) continue;
      this.cans.push({ x, y: BIGCAN.y, r: BIGCAN.r, got: false });
      return;
    }
  }

  spawnLetter(from, w) {
    const idx = this.nextLetter();
    if (idx === null) return;   // เก็บครบแล้ว หรือกำลังอยู่ในโบนัส

    for (let x = from + 120; x < from + w - 120; x += 20) {
      if (!this.isClearSpot(x, LETTER.clearance)) continue;
      this.letters.push({ x, y: LETTER.y, r: LETTER.r, idx, got: false });
      return;
    }
  }

  /**
   * ทิ้งของที่หลุดจอไปแล้ว
   * ถ้าไม่ทำ array จะโตไม่หยุดจน FPS ตกภายใน 1-2 นาที
   */
  cull(camera) {
    const cut = camera - 200;
    // ชิ้นที่ถูกชนกระเด็นไม่ใช้เส้น cut ปกติ เพราะมันลอยสวนทางไปข้างหน้าได้
    // ต้องรอให้หมดอายุหรือร่วงพ้นจอล่างแทน
    // ลบในที่ (perf M1 · 4 ธ.ค. 2026) — เดิม filter() สร้าง array ใหม่ 11 ตัวทุกเฟรม · ผลเท่าเดิม (ลำดับเดิม ของที่เหลือชุดเดิม)
    // ปลอดภัยเพราะไม่มีใครถือ array ของด่านค้างข้ามเฟรม (ทุกที่อ่าน this.level.xxx ใหม่ทุกครั้ง)
    keepIf(this.obstacles, (o) => (o.smashed
      ? o.life > 0 && o.y < VIEW.H + 180
      : o.x + o.w > cut));
    keepIf(this.fishes, (f) => f.x > cut);
    keepIf(this.pits, (p) => p.x + p.w > cut);
    keepIf(this.plats, (p) => p.x + p.w > cut);
    keepIf(this.shields, (s) => s.x > cut);
    keepIf(this.potions, (p) => p.x > cut);
    keepIf(this.magnets, (m) => m.x > cut);
    keepIf(this.letters, (l) => l.x > cut);
    keepIf(this.nips, (n) => n.x > cut);
    keepIf(this.cans, (c) => c.x > cut);
    keepIf(this.boxes, (b) => b.x > cut);
  }

  isOverPit(worldX) {
    return this.pits.some((p) => worldX > p.x + 6 && worldX < p.x + p.w - 6);
  }

  /**
   * ผิวที่เท้าจะยืนในเฟรมนี้ — null = ไม่มีอะไรรองรับ
   * ตัวละครถามที่นี่ที่เดียว จึงไม่ต้องรู้ว่าด่านนี้มีพื้นเหยียบหรือเปล่า
   */
  surfaceAt(cx, prevX, prevY, y, wasOnGround, pitsSolid) {
    return footing(this.pits, this.plats, cx, prevX, prevY, y, wasOnGround, pitsSolid,
      Math.abs(cx - prevX) / SPEED.run);
  }

  /** ผิวที่สูงที่สุด ณ x ไม่นับพื้นปกติ — ใช้ตอนหาที่โล่งวางของ */
  topAt(worldX) {
    return highestTop(this.plats, worldX);
  }
}
