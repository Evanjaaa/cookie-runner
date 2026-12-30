// src/weekly-map.js
// ─────────────────────────────────────────────────────────────
// แมพของด่านประจำสัปดาห์ที่ผู้ใช้จัดเองแล้วกด "บันทึกลงเกม" ในหน้าออกแบบด่าน (28 ธ.ค. 2026)
//
//   { [id ฉาก]: { route: [{ p } | { p, d }], docs: [ท่อนที่จัดเอง], pins: { stars, itemAt, glade, puffers, thieves } } }
//   route  p = ท่อนในคลัง PATTERNS · d = id ของท่อนใน docs (แปลงเป็นของจริงด้วย chunk-doc.js ตัวเดียวกับหน้าออกแบบ)
//   pins   { step, x } = ท่อนที่เท่าไหร่ + ระยะจริงจากหัวท่อน (หลังขยายท่อนแล้ว)
//          puffers = ปลาปักเป้ารอเก็บ · thieves = น้องวิ่งถึงตรงนี้แล้วลูกสมุนมาแย่งปลา (ไม่มีช่องนี้ = วางให้เองตาม fishPins)
//
// ไม่มีแมพที่บันทึกไว้ = ใช้เส้นทางตั้งต้นใน stages.js + weekly-boss.js
// ─────────────────────────────────────────────────────────────
import { FALLER, LEVEL, PLAYER_X, VIEW } from './config.js';
import { ANCHORS, PLAT_T, build } from './chunk-doc.js';
import { PATTERNS, PICKUPS, spreadChunk } from './level.js';
import { PROP_OBSTACLES } from './obstacles.js';
import { WEEKS } from './weekly-boss.js';
import { SAVED_MAP } from './weekly-map-saved.js';
import { VINE_RUNIN } from './vine-setup.js';
import { RAFT_MAP, RAFT_RUNIN, RAFT_SHIFT } from './raft-setup.js';
import { SEAL_RUNIN } from './seal-setup.js';

/** ด่านที่จัดแมพเองได้ = ด่านรายสัปดาห์ที่มีฉากกับเส้นทางของตัวเอง */
export const MAP_STAGES = WEEKS.flatMap((w) => w.previewAdventure?.stages || []).filter((s) => s.scene && !s.patterns && !s.boss);
export const mapStage = (id) => MAP_STAGES.find((s) => s.scene === id) || null;

const FLAGS = ['shrimp', 'shield', 'magnet', 'letter', 'nip', 'can'];
const OBS = new Set(['jump', 'spike', 'spikeRow', 'bar', 'crate', 'prop', 'pit', 'faller', 'bee', 'ball', 'geyser', 'item']);
const FOOD = new Set(['fishRun', 'fishJump', 'fishDouble', 'arcMid', 'arcHigh', 'fishWave', 'fishLow', 'fishFlake', 'fishDots', 'fishSky']);
const NUM = {   // ช่องตัวเลขของชิ้น: [ต่ำสุด, สูงสุด]
  x: [-2000, 6000], w: [10, 3000], h: [5, 300], lift: [0, 400], n: [0, 60], gap: [4, 200], humps: [1, 12],
  rows: [1, 3], rise: [-60, 400], arm: [4, 120], lead: [0, 12], tail: [0, 12], warn: [0, FALLER.warnFrames * 6], phase: [-360, 720], letter: [0, 20],
};
const GROUP = new Set(['jump', 'obs', 'item', 'sp', 'arc', 'free', 'plat']);
const ID = /^[\w-]{1,24}$/;
const word = (v, n = 40) => typeof v === 'string' && v.length <= n;
const num = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null);

function cleanItem(q) {
  if (!q || typeof q !== 'object' || !ID.test(q.id) || !GROUP.has(q.group)) return null;
  if (!OBS.has(q.t) && !FOOD.has(q.t) && !PLAT_T.has(q.t)) return null;
  if (q.t === 'prop' && !Object.hasOwn(PROP_OBSTACLES, q.kind)) return null;
  if (q.t === 'item' && !Object.hasOwn(PICKUPS, q.kind)) return null;
  const it = { id: q.id, t: q.t, group: q.group };
  for (const [k, [lo, hi]] of Object.entries(NUM)) { const v = num(q[k], lo, hi); if (v !== null) it[k] = Math.round(v * 1000) / 1000; }
  it.x ??= 0;
  for (const k of ['kind', 'art', 'top', 'lane', 'grpName']) if (word(q[k])) it[k] = q[k];
  for (const k of ['grp', 'runTo']) if (ID.test(q[k])) it[k] = q[k];
  if (q.under === true) it.under = true;
  if (q.link && ID.test(q.link.id) && Object.hasOwn(ANCHORS, q.link.key)) it.link = { id: q.link.id, key: q.link.key };
  if (q.t === 'fishDots') it.pts = (Array.isArray(q.pts) ? q.pts : []).slice(0, 600).filter((p) => Array.isArray(p) && num(p[0], 0, 0) !== null && num(p[1], 0, 0) !== null).map((p) => [num(p[0], -3000, 3000), num(p[1], -400, 400)]);
  return it;
}

function cleanDoc(d) {
  if (!d || !ID.test(d.id) || !Array.isArray(d.items)) return null;
  const width = num(d.width, 400, 4000);
  if (width === null) return null;
  return {
    id: d.id, name: word(d.name, 80) ? d.name : 'ท่อน', width, exact: d.exact === true,
    kind: word(d.kind, 12) ? d.kind : 'obstacle', diff: num(d.diff, 1, 5) ?? 1, ...(d.partial ? { partial: true } : {}),
    items: d.items.slice(0, 200).map(cleanItem).filter(Boolean),
  };
}

const pinOf = (p, steps) => {
  const step = num(p?.step, 0, steps - 1), x = num(p?.x, 0, 4000);
  return step === null || x === null ? null : { step: Math.round(step), x: Math.round(x) };
};

/** แมพของด่านเดียว — รับเฉพาะของที่รู้จัก · null = ใช้ไม่ได้ */
export function cleanMap(m, id) {
  const def = mapStage(id);
  if (!def || !m || !Array.isArray(m.route) || !m.route.length || m.route.length > 60) return null;
  const docs = (Array.isArray(m.docs) ? m.docs : []).slice(0, 60).map(cleanDoc).filter(Boolean), have = new Set(docs.map((d) => d.id));
  const route = [];
  for (const s of m.route) {
    if (!s || !Number.isInteger(s.p) || !PATTERNS[s.p]) return null;
    if (s.d !== undefined && !have.has(s.d)) return null;   // ท่อนที่จัดไว้หายไป = ห้ามแอบสลับเป็นท่อนเดิม
    const q = { p: s.p };
    if (s.d) q.d = s.d;
    if (s.kibble === 'cluster' || s.kibble === 'alternate') q.kibble = s.kibble;
    for (const k of FLAGS) if (s[k] === true) q[k] = true;
    route.push(q);
  }
  const used = new Set(route.map((s) => s.d)), pins = { stars: [] };
  for (const p of (m.pins?.stars || []).slice(0, 9)) { const q = pinOf(p, route.length); if (q) pins.stars.push({ ...q, fall: p.fall !== false }); }
  const item = pinOf(m.pins?.itemAt, route.length), glade = pinOf(m.pins?.glade, route.length);
  if (item) pins.itemAt = item;
  for (const k of ['puffers', 'thieves']) if (Array.isArray(m.pins?.[k])) pins[k] = m.pins[k].slice(0, 12).map((p) => pinOf(p, route.length)).filter(Boolean);
  if (def.glade) { if (!glade) return null; pins.glade = glade; }
  return { route, docs: docs.filter((d) => used.has(d.id)), pins };
}

/** ทั้งไฟล์: { id: แมพ } */
export function cleanMaps(o) {
  const out = {};
  for (const id of Object.keys(o || {})) { const m = cleanMap(o[id], id); if (m) out[id] = m; }
  return out;
}

/** route ที่ Level ใช้ได้เลย — ท่อนที่จัดเองกลายเป็น step.fn */
export const liveRoute = (route, docById) => route.map((s) => {
  const d = s.d && docById(s.d);
  return d ? { ...s, fn: (x) => ({ ...build(d, x), width: d.width, partial: !!d.partial, exact: !!d.exact }) } : s;
});

/**
 * จุดตั้งต้นของปลาปักเป้ากับลูกสมุนแย่งปลา กระจายตามความยาวก่อนถึงลานมินิเกม (ลูกสมุนมาครั้งหนึ่งกินทางราว 4,000 หน่วย จบก่อนถึงลาน)
 * steps = เส้นทางที่ Level ใช้ได้ (liveRoute) · busy = [{ step, x }] ดาวกับไอเทมที่ห้ามทับ
 */
export function fishPins(steps, glade, busy = [], foe) {
  const hit = [], at = []; let end = 0;
  for (const s of steps) {
    const c = (s.fn || PATTERNS[s.p])(0), w = spreadChunk(c, 0, c.width || LEVEL.chunkW); at.push(end);
    for (const o of [...(c.obs || []), ...(c.pit || []), ...(c.plats || [])]) hit.push([end + o.x - 120, end + o.x + o.w + 120]);
    end += w;
  }
  const world = (p) => at[p.step] + p.x, far = glade ? world(glade) + glade.from : end, out = { puffers: [], thieves: [] };
  for (const p of busy) hit.push([world(p) - 90, world(p) + 90]);
  const pin = (x) => { let step = at.length - 1; while (step && at[step] > x) step--; return { step, x: Math.round(x - at[step]) }; };
  if (far < 5000) return out;
  for (const k of [0.1, 0.45, 0.8]) for (let x = far * k; x < far - 500; x += 20) if (!hit.some(([a, b]) => x > a && x < b)) { out.puffers.push(pin(x)); break; }
  const late = () => { let x = Math.max(far * 0.24, far - 9800); while (x < far - 6000 && hit.some(([a, b]) => x > a && x < b)) x += 20; return x; };          // เจ้ากล้วยยามเฝ้าหน้าปราสาท จึงมาช่วงท้ายด่าน และยืนบนพื้นโล่ง
  for (const k of foe ? [0.24] : [0.24, 0.6]) if (          // ลูกสมุนที่มีระบบของตัวเองอยู่นาน ด่านละตัวพอ
    far * k < far - 4400) out.thieves.push(pin(foe === 'guard' ? late() : far * k));
  return out;
}

/** ตำแหน่งดาว ไอเทม ลานมินิเกมของเส้นทางตั้งต้น เป็นระยะจริงหลังขยายท่อน (หน้าออกแบบใช้ตั้งต้น)
 *  route สั้นกว่าเส้นทางตั้งต้น (แมพร่างเก่า) = วางตามสัดส่วนของด่านแทน · steps = เส้นทางที่ Level ใช้ได้ ส่งมา = เติมจุดปลาปักเป้ากับลูกสมุนให้ด้วย */
export function defaultPins(id, route, steps = null) {
  const def = mapStage(id);
  if (!def) return null;
  const real = (p) => {
    const step = route[p.step];
    if (!step || step.d) {
      const all = Math.max(...[...def.stars, def.itemAt, def.glade].map((q) => q?.step || 0)) + 3;
      return { step: Math.min(route.length - 1, Math.floor((p.step / all) * route.length)), x: 300 };
    }
    const c = PATTERNS[step.p](0), mark = { x: p.x };
    c.pickups = [...(c.pickups || []), mark];
    spreadChunk(c, 0, c.width || LEVEL.chunkW);
    return { step: p.step, x: Math.round(mark.x) };
  };
  const out = { stars: def.stars.map((p) => ({ ...real(p), fall: p.fall !== false })), ...(def.itemAt ? { itemAt: real(def.itemAt) } : {}), ...(def.glade ? { glade: real(def.glade) } : {}) };
  return steps ? { ...out, ...autoFish(id, steps, out) } : out;
}
/** จุดปลาปักเป้ากับลูกสมุนที่วางให้เองบนแมพ steps · foe = ลูกสมุนประจำด่าน (null = กติกาเดิมก่อนด่านนั้นมีลูกสมุนของตัวเอง) */
export const autoFish = (id, steps, p, foe = mapStage(id).foe) => fishPins(steps, p.glade && { ...p.glade, from: gladeOf(id).from }, [...p.stars, ...(p.itemAt ? [p.itemAt] : [])], foe);

/**
 * ลานของแต่ละมินิเกม — from/to = ช่วงที่ต้องโล่ง (ระยะเทียบกับจุดที่น้องยืนกลางลาน)
 * กล้องหยุดให้น้องอยู่ที่ PLAYER_X — ทุกอย่างที่เห็นบนจอตอนนั้นคือลาน + ช่วงที่น้องวิ่งเข้าฉากโดยผู้เล่นยังกดอะไรไม่ได้
 */
const GLADES = {
  bananaShuffle: { name: 'ต้นกล้วยซ่อนดาว', from: -520, to: VIEW.W - PLAYER_X },
  vineSwing: { name: 'ลูกสมุนโหนเถาวัลย์', from: -Math.ceil(VINE_RUNIN / 10) * 10 - 20, to: VIEW.W - PLAYER_X },
  // shift = ฉากหลังเลื่อนเพิ่มระหว่างอยู่บนแพ · river = ช่วงกล้องที่ผืนแม่น้ำอยู่ในจอ (ฉากหลังไม่วางของริมตลิ่งตรงนั้น)
  raftRun: { name: 'แพกล้วยหนีแก่ง', from: -Math.ceil(RAFT_RUNIN / 10) * 10 - 20, to: VIEW.W - PLAYER_X, shift: RAFT_SHIFT, river: [RAFT_MAP.from, RAFT_MAP.to].map((x) => x + PLAYER_X + 20 - VIEW.W) },
  starSeal: { name: 'ปลดผนึกดาวแห่งความหวัง', from: -Math.ceil(SEAL_RUNIN / 10) * 10 - 20, to: VIEW.W - PLAYER_X },
};
export const gladeOf = (id) => GLADES[mapStage(id)?.glade?.game] || null;

/** ข้อมูลที่ฉากหลังใช้ไล่ช่วงของด่าน: ความยาวเป็นระยะกล้อง + จุดลานมินิเกมที่ต้องเว้นของตกแต่งไว้ (เกมกับหน้าออกแบบใช้ตัวเดียวกัน)
 *  @param gladeX, endX ระยะในด่าน (นับจากหัวท่อนแรก) @param startX ท่อนแรกเริ่มที่พิกัดไหนของสนาม */
export function sceneSpan(id, gladeX, endX, startX = 0) {
  // มินิเกมแพเลื่อนฉากหลังเพิ่มเองระหว่างที่ระยะของด่านหยุดรอ — ความยาวของฉากจึงรวมช่วงนั้นด้วย
  const g = gladeX == null ? null : gladeOf(id), more = g?.shift || 0, cam = (x) => startX + x - PLAYER_X;
  const end = Math.max(1, cam(endX) + more), at = cam(gladeX);
  return { end, clearAt: gladeX == null || more ? undefined : at / end, ...(more ? { river: [at + g.river[0], at + g.river[1]] } : {}) };
}

// ── ลองเล่นแมพที่ยังไม่ได้บันทึก (ปุ่ม "ลองเล่น" ในหน้าออกแบบ เปิดเกมด้วย ?weekly=1&try=1) ──
export const TRY_KEY = 'mz-weekly-try';
const TRY_Q = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
/** ?weekly=1&boss=1 = เข้าสนามบอสด่าน 5 เลย (หัวใจเต็ม ไม่บันทึกความคืบหน้า) */
export const TRY_BOSS = TRY_Q.get('boss') === '1';
export const TRYING = TRY_BOSS || TRY_Q.get('try') === '1';
let draft;
export function tryDraft() {
  if (!TRYING || TRY_BOSS) return null;
  if (draft === undefined) { try { draft = JSON.parse(localStorage.getItem(TRY_KEY)); } catch { draft = null; } }
  return draft;
}

/** ก่อนเขียนไฟล์: ด่านไหนใช้ไม่ได้ต้องหยุดทั้งหมด ห้ามตัดทิ้งเงียบ ๆ (จะเท่ากับลบแมพของผู้ใช้) · {} = กลับไปแมพตั้งต้น */
export function checkMaps(o) {
  const out = cleanMaps(o);
  for (const id of Object.keys(o)) if (!out[id]) throw new Error(`แมพของด่าน ${id} ใช้ไม่ได้`);
  return out;
}

/** แมพที่ใช้เล่นจริงของฉากนี้ · null = เส้นทางตั้งต้น */
export function weeklyMap(id) {
  const t = tryDraft(), m = cleanMap(t?.id === id ? t.map : SAVED_MAP[id], id);
  if (!m) return null;
  const docs = new Map(m.docs.map((d) => [d.id, d]));
  return { route: liveRoute(m.route, (k) => docs.get(k)), pins: m.pins };
}
