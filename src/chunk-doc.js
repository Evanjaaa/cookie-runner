// src/chunk-doc.js
// ─────────────────────────────────────────────────────────────
// เอกสารของท่อน (ที่จัดในหน้าออกแบบด่าน) → ของจริงในเกม
//
// ใช้ร่วมกันทั้งหน้าออกแบบด่าน (editor/main.js) และแมพที่บันทึกลงเกม (weekly-map.js)
// ของที่เห็นตอนจัดกับของที่ผู้เล่นเจอจึงมาจากโค้ดบรรทัดเดียวกัน · โครงเอกสารดูหัวไฟล์ editor/main.js
//   d.exact = ความกว้างจริงแล้ว เกมไม่ขยายท่อนซ้ำ (ดู spreadChunk) วางตรงไหนอยู่ตรงนั้น
// ─────────────────────────────────────────────────────────────
import { BODY, FALLER, GROUND_Y, HAZARD, LEVEL, SPEED } from './config.js';
import { AUTHOR, PICKUPS, RETIRED_PICKUPS, highestTop, thinFood } from './level.js';
import { PROP_OBSTACLES } from './obstacles.js';

const A = AUTHOR;
const { spike, bar, crate } = LEVEL;

/** จุดเกาะ — ตำแหน่งบนส่วนโค้งกระโดดที่ "มีความหมาย" · ตัวเลขมาจาก level.js ทั้งหมด ที่นี่แค่ตั้งชื่อไทย */
export const ANCHORS = {
  AT:        { v: 0,                        label: 'ตรงจุดกด',        code: null },
  HALF:      { v: A.HALF,                   label: 'กลางโค้งเดี่ยว',   code: 'HALF' },
  JUMP_PEAK: { v: A.JUMP_PEAK,              label: 'ยอดโค้งเดี่ยว',    code: 'JUMP_PEAK' },
  JUMP_SPAN: { v: A.JUMP_SPAN,              label: 'จุดลงพื้น (เดี่ยว)', code: 'JUMP_SPAN' },
  DBL_PEAK:  { v: A.DBL_PEAK,               label: 'ยอดโค้งสองชั้น',   code: 'DBL_PEAK' },
  DBL_SPAN:  { v: A.DBL_SPAN,               label: 'จุดลงพื้น (สองชั้น)', code: 'DBL_SPAN' },
  DOUBLE:    { v: A.DOUBLE_AT * SPEED.run,  label: 'กดชั้นสองกลางอากาศ', code: 'DOUBLE_AT * SPEED.run' },
};

/**
 * ของที่วาง "กึ่งกลางชิ้น" ตรงจุดเกาะ
 * ของแข็งกับของพิเศษเป็นก้อนที่มีความกว้าง จุดที่คนออกแบบคิดถึงคือกลางก้อน
 * ส่วนของกินเป็นแถวที่ไหลไปทางขวา จุดที่คิดถึงคือเม็ดแรก จึงใช้ขอบซ้าย
 */
export const CENTERED = new Set(['obs', 'sp']);
/** พื้นเหยียบได้ */
export const PLAT_T = new Set(['hill', 'ledge']);

export function itemW(it) {
  if (it.t === 'spike') return spike.w;
  if (it.t === 'spikeRow') return (Math.max(1, it.n) - 1) * it.gap + spike.w;
  if (it.t === 'bar') return bar.w;
  if (it.t === 'crate') return crate.w;
  if (it.t === 'prop') return PROP_OBSTACLES[it.kind] ? PROP_OBSTACLES[it.kind].w : spike.w;
  if (it.t === 'pit') return it.w;
  if (it.t === 'faller') return FALLER.w;
  if (it.t === 'bee') return HAZARD.bee.w;
  if (it.t === 'ball') return HAZARD.ball.r * 2;
  if (it.t === 'geyser') return HAZARD.geyser.w;
  if (PLAT_T.has(it.t)) return it.w;
  return 0;
}

export function byId(d, id) { return d.items.find((q) => q.id === id); }

/** x จริงของชิ้นหนึ่ง — ตามจุดเกาะถ้ามี depth กันลูกโซ่วนกลับมาหาตัวเอง */
export function xOf(d, it, depth = 0) {
  if (it.link && depth < 4) {
    const j = byId(d, it.link.id);
    if (j && j.t === 'jump') {
      const a = ANCHORS[it.link.key] || ANCHORS.AT;
      const base = xOf(d, j, depth + 1);
      // ดู CENTERED ว่าชนิดไหนวางกึ่งกลาง ชนิดไหนวางขอบซ้าย
      return CENTERED.has(it.group) ? base + a.v - itemW(it) / 2 : base + a.v;
    }
  }
  return it.x;
}

/** จำนวนเม็ดของแถวพื้นที่ยืดไปจนถึงจุดกด — คิดสดทุกครั้ง จะได้ตามจุดกดไปเอง */
export function countOf(d, it) {
  if (it.t === 'fishRun' && it.runTo) {
    const j = byId(d, it.runTo);
    if (j) return A.leadCount(xOf(d, j) - xOf(d, it), it.gap);
  }
  return it.n;
}

/** แปลงเอกสารเป็นของจริงที่เกมใช้ พร้อมแปะ src ไว้ให้รู้ว่าเม็ดไหนมาจากชิ้นไหน */
export function build(d, off = 0) {
  const obs = [];
  const pit = [];
  const fish = [];
  const jumps = [];
  const fallers = [];
  const hazards = [];
  const plats = [];
  const pickups = [];
  const taps = [];      // จุดกดของลายกระโดดสองชั้น — อยู่ในตัวลายเอง ไม่ต้องวางจุดกดแยก

  // พื้นเหยียบต้องมาก่อน แถวที่ "เกาะผิว" จะได้รู้ว่าผิวอยู่ตรงไหน ไม่ว่าวางชิ้นไหนก่อน
  for (const it of d.items) {
    if (!PLAT_T.has(it.t)) continue;
    const x = xOf(d, it) + off;
    // art = หน้าตาของด่านที่เลือกไว้ (ไม่มี = ตามด่านที่วาง) — ภาพอย่างเดียว ไม่แตะการชน
    const art = it.art ? { art: it.art } : {};
    if (it.t === 'hill') plats.push(tag({ kind: 'hill', x, w: it.w, h: it.h, ...art }, it));
    else {
      plats.push(tag({ kind: 'ledge', x, w: it.w, top: GROUND_Y - it.lift, ...art }, it));
      // หลุมข้างใต้สั้นกว่าตัวพื้นลอยข้างละ 24px — เดินสุดปลายพื้นลอยแล้วยังลงพื้นปกติได้
      if (it.under && it.w > 60) pit.push(tag({ x: x + 24, w: it.w - 48 }, it));
    }
  }

  for (const it of d.items) {
    const x = xOf(d, it) + off;
    const n = countOf(d, it);
    let made = null;

    switch (it.t) {
      case 'jump': jumps.push(x); break;
      case 'spike': obs.push(tag(A.groundSpike(x), it)); break;
      case 'spikeRow':
        for (let i = 0; i < Math.max(1, it.n); i++) obs.push(tag(A.groundSpike(x + i * it.gap), it));
        break;
      case 'bar': obs.push(tag(A.lowBar(x), it)); break;
      case 'crate': obs.push(tag(A.crateStack(x, it.rows), it)); break;
      case 'prop': obs.push(tag(A.propObs(x, it.kind), it)); break;
      case 'pit': pit.push(tag({ x, w: it.w }, it)); break;
      // โค้งเดี่ยวที่มี gap = ห่างเท่ากันทุกตัว (ค่าตั้งต้น FISH_GAP) · ไม่มี = แบบเก่าที่เรียงตามเฟรม
      case 'fishJump': made = it.gap ? A.fishArc(x, n, it.gap) : safeArc(A.fishJump, x, n); break;
      case 'fishDouble': made = safeArc(A.fishDouble, x, n); break;
      case 'arcMid': made = it.gap ? A.fishArc(x, n, it.gap) : safeArc(A.arcMid, x, n); break;
      case 'arcHigh': made = safeArc(A.arcHigh, x, n); break;
      case 'fishSky': made = A.fishSky(x, it.kind, n, it.lead, it.tail); taps.push(x, x + ANCHORS.DOUBLE.v); break;
      case 'fishWave': made = safeArc((xx, nn) => A.fishWave(xx, nn, it.gap, it.humps), x, n); break;
      case 'fishFlake': made = A.fishFlake(x, it.arm); break;
      case 'fishDots': made = A.fishDots(x, it.pts || []); break;
      case 'fishRun': made = n > 0 ? A.fishRun(x, n, it.gap) : []; break;
      case 'fishLow': made = n > 0 ? A.fishLow(x, n, it.gap) : []; break;

      // ของพิเศษเก็บรูปร่างตรงกับที่ Level สร้างตอนเกิดจริง (ดู addFaller/addHazard)
      // ตำแหน่งแนวตั้งของ "ของร่วง" ไม่ต้องเก็บ เพราะมันตกจากเพดานลงพื้นเสมอ
      case 'faller':
        fallers.push(tag({ x, w: FALLER.w, h: FALLER.h, warn: warnOf(it) }, it));
        break;
      case 'bee': {
        const b = HAZARD.bee;
        const t = phaseOf(it);
        hazards.push(tag({ kind: 'bee', x, w: b.w, h: b.h, y: b.midY + Math.sin(t) * b.amp, t, phase: t }, it));
        break;
      }
      case 'geyser': {
        const b = HAZARD.geyser;
        hazards.push(tag({ kind: 'geyser', x, w: b.w, h: b.base, y: GROUND_Y - b.base, t: phaseOf(it), phase: phaseOf(it), k: 0, bubble: 0 }, it));
        break;
      }
      case 'item': {
        // รูปร่างตอนเกิดมาจาก PICKUPS ตัวเดียวกับเกม — ตำแหน่งสูงจึงตรงกับของที่ระบบวางเองเสมอ
        const def = PICKUPS[it.kind];
        // ชนิดที่เกมเลิกวางแล้ว (RETIRED_PICKUPS) — ท่อนเก่าที่มีอยู่ไม่แสดง/ไม่จำลอง ให้ตรงกับเกม
        if (def && !RETIRED_PICKUPS.has(it.kind)) pickups.push(tag({ ...def.make(x, it.letter || 0), kind: it.kind }, it));
        break;
      }
      case 'ball': {
        const r = HAZARD.ball.r;
        hazards.push(tag({ kind: 'ball', x, w: r * 2, h: r * 2, y: GROUND_Y - r * 2, spin: 0 }, it));
        break;
      }
      default: break;
    }

    if (made) {
      // ลายวาดเองยกขึ้นลงได้อิสระ ไม่ต้องดูดเข้าชั้นมาตรฐานเหมือนแถวพื้น
      if (it.t === 'fishDots') { if (it.rise) made = A.lift(made, it.rise); }
      else if (it.t === 'fishRun') made = laneOf(made, it, plats);
      // โค้ง ซุ้ม คลื่น เกล็ดหิมะ แถวลอดคาน — ยกได้อิสระด้วย lift ตัวเดียวกับเกม
      // (โค้งที่ยกพ้นเส้นทางกระโดดจะเก็บไม่ได้ ตัวตรวจด่านจะวงแดงให้เห็นเอง)
      else if (it.rise) made = A.lift(made, it.rise);
      if (it.top) made = topping(made, it.top);
      for (const f of made) fish.push(tag(f, it));
    }
  }

  // ลายกระโดดสองชั้น: ตัวที่วิ่งเก็บบนพื้นหลบสิ่งกีดขวางกับหลุมเอง · มีจุดกดเดิมตรงนั้นอยู่แล้วไม่ใส่ซ้ำ
  // และหลบปลาของลายข้าง ๆ (สองลายใกล้กัน แถวลงของลายแรกกับแถวก่อนกดของลายถัดไปต้องไม่ซ้อน)
  const food = fish.filter((f) => !f.edge), near = A.FISH_GAP * 0.7;
  for (const f of fish) if (f.edge && !hitsGround(f, obs, pit) && !food.some((q) => q.keep && Math.hypot(q.x - f.x, q.y - f.y) < near)) food.push(f);
  for (const t of taps) if (!jumps.some((j) => Math.abs(j - t) < SPEED.run)) jumps.push(t);
  jumps.sort((a, b) => a - b);
  // ความแน่นของกินแบบเดียวกับตอนปูท่อนในเกม (thinFood) — เห็นในหน้านี้เท่ากับที่ผู้เล่นเจอจริง
  return { obs, pit, fish: thinFood(food), jumps, taps, fallers, hazards, plats, pickups };
}

/** ปลาบนพื้นตัวนี้อยู่ตรงสิ่งกีดขวางหรือปากหลุมไหม (วิ่งเก็บไม่ได้) */
export function hitsGround(f, obs, pit) {
  return [...obs, ...pit].some((o) => f.x > o.x - BODY.standW / 2 - f.r && f.x < o.x + o.w + BODY.standW / 2 + f.r);
}

/** เฟสเริ่มแกว่งของผึ้ง (เรเดียน) — เก็บในเอกสารเป็นองศาให้คนอ่านง่าย */
export function phaseOf(it) {
  return ((it.phase || 0) * Math.PI) / 180;
}

/** ยกแถวพื้นไปชั้นที่เลือก — ใช้ lift ตัวเดียวกับที่โค้ดส่งออกเรียก */
function laneOf(items, it, plats) {
  if (it.lane === 'surface') {
    for (const f of items) {
      const top = highestTop(plats, f.x);
      if (top !== null) f.y = top - BODY.standH / 2;
    }
    return items;
  }
  return it.rise ? A.lift(items, it.rise) : items;
}

/** โรยของหายากลงแถวที่เพิ่งสร้าง — ฟังก์ชันชุดเดียวกับที่เกมใช้ตอนวิ่งจริง */
export function topping(items, kind) {
  if (kind === 'shrimp') return A.withShrimp(items);
  if (kind === 'shrimpAll') return A.withShrimp(items, 'all');
  if (kind === 'jellyAll') return A.withTreat(items, 'jelly');
  if (kind === 'crystal') return A.withTreat(items, 'crystal', 'top');
  if (kind === 'crystalAll') return A.withTreat(items, 'crystal');
  return A.withKibble(items, kind);
}

/** ช่วงเตือนของของร่วง — ท่อนเก่าที่บันทึกไว้ก่อนมีช่องนี้จะไม่มีค่า ใช้ค่ากลางของเกมแทน */
export function warnOf(it) {
  return it.warn === undefined ? FALLER.warnFrames : it.warn;
}

function tag(o, it) { o.src = it.id; return o; }

/** ตัวช่วยที่หารด้วย (count-1) จะพังถ้า count < 2 — กันไว้ตรงนี้ที่เดียว */
function safeArc(fn, x, n) { return n >= 2 ? fn(x, n) : []; }
