// src/town/picnic/index.js
// ─────────────────────────────────────────────────────────────
// ลานปิกนิกใต้ต้นราชพฤกษ์ — ตัวคุมฝั่งเกม (ผู้ใช้ 24 ธ.ค. 2026) · กติกา rules.js · ส่วนที่เหมือนลานอาหารเหมียว (สถานะ สั่ง จ่าย ท่ากิน แถบบนจอ) ใน cafe/diner.js
//   ไฟล์นี้ = ของที่นี่ที่เดียว: น้องหุ่นประจำซุ้ม (ตัวเดียวดูแลสองโต๊ะ) เสียงหุ่น กล้องตามไปดูหุ่นทำของ ลำดับการวาด · ภาพฉากอยู่ scene.js · ท่าหุ่นอยู่ bot.js
//   ที่นั่ง si = โต๊ะ×2 + ฝั่ง (0,1 = เสื่อ โต๊ะ 1 · 2,3 = โต๊ะกลม โต๊ะ 2)
// ─────────────────────────────────────────────────────────────
import { RULES, TABLES, T, tableOf, botAt, eaten, onTable } from './rules.js';
import { catOf, CATS, PICNIC } from '../cafe/menu.js';
import { createDiner, shade, onLayer, clamp } from '../cafe/diner.js';
import { GY, PICNIC_DX } from '../layout.js';
import { zoneDraw, zoneVeil } from '../zone-shift.js';
import { STALL, BIN, BOT_HOME } from './spots.js';
import { drawDish, CRUMB } from './food.js';
import { BIN_LID, drawBins } from './props.js';
import { drawBot, STRIDE } from './bot-art.js';
import { botPose, slotAt, drawCounter, drawSnot, drawBotFx, posterPose } from './bot.js';
import { stepSwings, drawPicnicMid, drawPicnicTables, drawPicnicAir, drawEggLip, picnicSeen, sceneK } from './scene.js';

const side = (si) => (si & 1 ? 1 : -1), of = (si) => TABLES[tableOf(si)];
const SAY = { ready: 'รับออเดอร์แล้ว', toCase: 'กำลังหยิบขนม', case: 'กำลังหยิบขนม', toTap: 'กำลังกดน้ำ', tap: 'กำลังกดน้ำ', lift: 'กำลังยกถาด', go: 'กำลังเดินมาเสิร์ฟ', greet: 'มาถึงแล้ว', down: 'มาถึงแล้ว', place: 'มาถึงแล้ว' };
/** ระหว่างรอ: หุ่นทำถึงขั้นไหนของออเดอร์นี้ (ขึ้นบนแถบ) */
function status(tb, si, t) {
  const b = botAt(tb, 0, t);
  if (b?.job.k === 'serve' && b.job.s.includes(si)) return SAY[b.step.k] || '';
  return b ? 'รอคิวแป๊บนะ' : 'ส่งออเดอร์แล้ว';
}
/** หน้าตาแท็บเล็ตของที่นี่ (cafe/tablet.js) */
export const VENUE = {
  id: 'picnic', title: 'ลานปิกนิก', menu: PICNIC, first: 'snack', colors: ['#F9A9B8', '#F5C75E'], paid: 'น้องหุ่นกำลังจัดถาดให้ รอที่โต๊ะแป๊บเดียวนะ', bot: poster,
  cats: ['snack', 'drink'].map((id) => { const c = CATS.find((q) => q.id === id); return id === 'snack' ? { ...c, name: 'ของทานเล่น', ico: 'bread' } : c; }),
};
const D = createDiner({
  R: RULES, T, field: 'picnic', units: 1, seats: 4, venue: VENUE, labels: { sit: 'นั่งปิกนิก' }, status,
  tableOf: (_, si) => ({ no: tableOf(si), name: `โต๊ะ ${tableOf(si) + 1}` }),
  seat: (_, si) => ({ x: of(si).x + side(si) * of(si).dx, y: GY - of(si).sit }),
  mouth: (_, si, near) => ({ x: of(si).x + side(si) * (of(si).dx - 1 - near * 4), y: GY - of(si).sit - 37 }),
  slot: (_, si, id) => { const q = slotAt(si, id); return { x: q.x + side(si) * 5, y: q.y - 9 }; },
  pill: (_, si, both) => ({ x: of(si).x + side(si) * 16, y: GY - (both ? 116 : 92) }),
  crumb: CRUMB,
});
const { C, ME, now, biteOf, drop, lift } = D;
export const { onNet: picnicNet, onReply: picnicReply, offline: picnicOffline, pose: picnicPose } = D;
/** hooks เดียวกับลานอาหาร · จ่ายเงินสำเร็จ = กล้องคนสั่งเลื่อนไปดูหุ่นทำของ */
export const initPicnic = (h) => D.init({ ...h, paid(ids) { watch = { at: now() }; h.paid?.(ids); } });
/** ที่นั่งของลานปิกนิกตรง x (place จาก layout.js) → { ti, si } · ไม่ใช่ = null */
export function picnicSeat(p, x) {
  if (p?.kind !== 'picnic') return null;
  const i = p.id === 'picTable' ? 1 : 0;
  return { ti: 0, si: i * 2 + (x - PICNIC_DX > TABLES[i].x ? 1 : 0) };
}
export const picnicBlock = (p, x) => { const s = picnicSeat(p, x); return D.block(s.ti, s.si); };
export const picnicLabel = (p, x) => { const s = picnicSeat(p, x); return D.label(s.ti, s.si); };

// ── ทุกเฟรม ─────────────────────────────────────────────────────
let P = null;   // ท่าหุ่นตอนนี้ (botPose) · null = อยู่ไกล ไม่ต้องคิด
/** v = { sit, here, camX, vw, busy, swings: { picSwing, picEgg } จำนวนคนนั่ง } */
export function picnicStep(dt, view) {
  const v = { ...view, camX: view.camX - PICNIC_DX };   // ในไฟล์นี้ทุกตำแหน่งเป็นพิกัดของโซน (zone-shift.js)
  const on = D.step(dt, v, (tb, ti, t) => {
    const b = botAt(tb, 0, t), near = picnicSeen(v.camX, v.vw, 260);
    follow(tb, b, v, t);
    P = near ? botPose(tb, b, t, performance.now()) : null;
    BIN_LID.food = P?.lid?.food || 0; BIN_LID.wet = P?.lid?.wet || 0;
    if (!P) { last.key = ''; return; }
    P.ti = b ? tableOf(b.job.s[0]) : -1;
    sounds(b, dt, P.x > v.camX - 70 && P.x < v.camX + v.vw + 70, v, t);
  });
  if (!on) { P = null; watch = goal = null; }
  stepSwings(dt, v.swings);
}

// ── เสียงหุ่น: ถึงจังหวะ u ของขั้นไหนก็ดังครั้งเดียว ──────────────────────────
const CUES = {
  ready: [[0, 'botHappy']], case: [[0.1, 'pkDoor', 1], [0.42, 'dishUp'], [0.7, 'dish'], [0.78, 'pkDoor', 0]],
  tap: [[0.13, 'pkGlass', 1], [0.29, 'pkGlass', 0], [0.37, 'pkPour', (T.tap * 0.33) / 1000], [0.73, 'pkPop'], [0.94, 'dish']],
  lift: [[0.3, 'pkHup']], greet: [[0, 'botMeow', 1.06]], down: [[0, 'pkSlide', -1]], up: [[0, 'pkSlide', 1]],
  place: [[T.land, 'dish']], pick: [[T.grab, 'dishUp']], bye: [[0, 'botHappy']], wash: [[0.8, 'pkPop']],
  toBin: [[0, 'botMeow', 0.94]],
  toss: (s) => { const wet = s.items.some((q) => catOf(q.id).id === 'drink'), food = s.items.length > (wet ? 1 : 0); return [[0.15, food ? 'dishUp' : 'pkGlass', 1], [0.22, 'pkDoor', 1], ...(wet ? [[0.5, 'pkPour', (T.toss * 0.2) / 1000]] : []), ...(food ? [[0.64, 'pkPlop']] : []), [0.88, 'pkDoor', 0], [0.91, 'dish']]; },
  nom: [[0.14, 'dishUp'], [0.44, 'nom'], [0.56, 'nom'], [0.68, 'nom'], [0.84, 'yum'], [0.9, 'dish']],
  sip: [[0.14, 'pkGlass', 1], [0.4, 'sip'], [0.52, 'sip'], [0.64, 'sip'], [0.84, 'yum'], [0.9, 'dish']],
};
const last = { key: '', n: 0, foot: 0, beat: 0, idle: '', snore: 0 };
function sounds(b, dt, on, v, t) {
  const sfx = D.hooks().sfx;
  if (!b) {   // ว่าง: สะดุ้งตื่น / กรนเบา ๆ ตามจังหวะหายใจ
    last.key = '';
    const k = P.key || '';
    if (on && k === 'wake' && last.idle !== 'wake') { sfx('pkSlide', 1); sfx('botMeow', 1.2); }
    if (on && P.zz > 0.6) { const n = Math.floor(t / 3490); if (n !== last.snore) { last.snore = n; const d = Math.abs(P.x - v.camX - v.vw * 0.45) / v.vw; if (d < 0.6) sfx('pkSnore', 1 - d); } }
    last.idle = k;
    return;
  }
  last.idle = '';
  const s = b.step, key = b.job.t0 + ':' + b.steps.indexOf(s), len = s.t1 - s.t0;
  if (key !== last.key) { last.key = key; const q = CUES[s.k]; last.list = typeof q === 'function' ? q(s) : q; last.n = 0; last.foot = Math.floor(P.x / (STRIDE / 2)); }
  const list = last.list;
  while (list && last.n < list.length && b.u >= list[last.n][0]) { const [u, name, a] = list[last.n++]; if (on && (b.u - u) * len < 420) sfx(name, a); }   // เพิ่งเลื่อนเข้าจอ = ไม่เล่นเสียงย้อนหลัง
  if (!on) return;
  if (P.moving) { const f = Math.floor(P.x / (STRIDE / 2)); if (f !== last.foot) { last.foot = f; if (P.moving > 0.12) sfx('pkStep', P.moving); } }
  if (s.k === 'sweep' && b.u > 0.16 && b.u < 0.72 && (last.beat += dt) > 15) { last.beat = 0; sfx('pkSweep'); }
  if (s.k === 'wash' && b.u > 0.18 && b.u < 0.74 && (last.beat += dt) > 17) { last.beat = 0; sfx('pkScrub'); }
}

// ── กล้อง: คนที่เพิ่งสั่งได้ดูหุ่นหยิบขนม กดน้ำ แล้วเดินตามถาดกลับมาหาตัวเอง (ซุ้มอยู่นอกจอจากทั้งสองโต๊ะ) ────
const LOOK = 8160, COOK = new Set(['ready', 'toCase', 'case', 'toTap', 'tap', 'lift']);
let watch = null, goal = null, glide = null;
function follow(tb, b, v, t) {
  goal = null;
  if (!watch) return;
  const me = v.sit && RULES.seatOf(C(), ME()), job = me && tb.jobs.filter((q) => q.k === 'serve' && q.t0 > watch.at - 4500 && q.s.some((n) => tableOf(n) === tableOf(me.si))).at(-1);
  if (!job) { if (!me || t - watch.at > 6000) watch = null; return; }   // ลุกไป = เลิกดู · ในห้องออนไลน์ใบสั่งอาจมาถึงช้ากว่าคำตอบจ่ายเงิน = รอก่อน
  if (t < job.t0 || v.busy) return;            // ยังไม่ถึงคิว / มีหน้าต่างเปิดอยู่
  if (b?.job !== job || !(COOK.has(b.step.k) || b.step.k === 'go')) { watch = null; return; }
  goal = b.step.k === 'go' ? b.x : LOOK;
}
/** กล้องตอนนี้ (ซ้ายจอ) หรือ null = ใช้การตามตัวน้องปกติ · want = ตำแหน่งปกติ · max = สุดขอบเมือง */
export function picnicCam(camX, want, vw, max, dt) {
  if (goal == null && !glide) return null;
  const out = goal != null, d = (out ? clamp(goal + PICNIC_DX - vw / 2, 0, max) : want) - camX;
  glide ||= { v: 0 };
  glide.v += (clamp(d * (out ? 0.07 : 0.1), -26, 26) - glide.v) * Math.min(1, (out ? 0.25 : 0.3) * dt);
  if (!out && Math.abs(d) < 40) { glide = null; return null; }
  return camX + glide.v * dt;
}
/** แตะจอระหว่างกล้องไปดูหุ่น = พากล้องกลับมาหาตัวน้องก่อน (ไม่ลุกจากที่) */
export function picnicSkip() { if (goal == null) return false; watch = goal = null; return true; }

// ── วาด ────────────────────────────────────────────────────────
// ลำดับ: พื้น (town-districts.js) → ของริมถนนอื่น → ซุ้ม ต้นไม้ โคม หุ่น เสื่อ/โต๊ะ → ม่านแสง → คนนั่งชิงช้า/ไข่ → หุ่นฝั่งซุ้ม → คนนั่งโต๊ะ → อาหาร แขนหุ่น → คนยืน → กลีบ เศษขนม คำพูด
const LATE = 7690;   // หุ่นเลยไปทางซุ้มแล้ว = เดินหน้าชิงช้า/เก้าอี้ไข่
const bot = (c, p, part) => { c.save(); c.translate(p.x, p.y); drawBot(c, p, part); c.restore(); if (part !== 'arms') drawSnot(c, p, now()); };
const boxed = (c, p, draw) => onLayer(c, p.x - 78, GY - 212, 222, 228, 1, draw);
export const picnicBack = zoneDraw(PICNIC_DX, (...a) => back(...a)), picnicFx = zoneDraw(PICNIC_DX, (...a) => fx(...a)),
  picnicNight = zoneDraw(PICNIC_DX, (c, camX, vw, veil) => night(c, camX, vw, zoneVeil(PICNIC_DX, veil))), picnicLate = zoneDraw(PICNIC_DX, (c, camX, vw, veil) => late(c, camX, vw, zoneVeil(PICNIC_DX, veil))),
  picnicFront = zoneDraw(PICNIC_DX, (c, camX, vw, sat, veil) => fronts(c, camX, vw, sat, zoneVeil(PICNIC_DX, veil)));
/** ชั้นหลังน้อง · sat = Set ของโต๊ะ (0/1) ที่ต้องวาดอาหารทีหลัง · night = มีม่านแสง (หุ่นวาดหลังม่านแทน) */
function back(c, camX, vw, t, sat, night) {
  if (!picnicSeen(camX, vw)) return;
  const ms = now();
  drawPicnicMid(c, camX, vw, t, ms, P?.stall);
  if (P && P.x <= LATE && !night) bot(c, P, P.front ? 'body' : '');
  drawPicnicTables(c, camX, vw);
  for (const i of [0, 1]) if (!sat.has(i)) front(c, i, ms);
}
/** กลางคืน หลังม่านแสง: หุ่นสว่างกว่าฉาก · ส่วนที่เสื่อ/โต๊ะบังตัดออก */
function night(c, camX, vw, veil) {
  if (!P || P.x > LATE || !picnicSeen(camX, vw)) return;
  boxed(c, P, (g) => {
    bot(g, P, P.front ? 'body' : ''); shade(g, veil, 0.34);
    if (TABLES.some((q) => Math.abs(q.x - P.x) < 190)) { g.save(); g.globalCompositeOperation = 'destination-out'; drawPicnicTables(g, P.x - 190, 380); g.restore(); }
  });
}
/** หุ่นฝั่งซุ้ม (หน้าคนที่นั่งชิงช้า/เก้าอี้ไข่) + แก้วใต้หัวกดน้ำ · ยืนหลังถังขยะ = ถังบังตัว แขนกับของที่เทอยู่หน้าถัง */
function late(c, camX, vw, veil) {
  if (!P || P.x <= LATE || P.x < camX - 150 || P.x > camX + vw + 90) return;
  const draw = (g) => {
    drawCounter(g, P, now());
    if (P.x < BIN.food - 50) { bot(g, P); return; }
    bot(g, P, 'body');
    g.save(); if (veil) g.globalCompositeOperation = 'destination-out'; drawBins(g, camX, vw, true); g.restore();   // กลางคืน: เจาะให้เห็นถังในฉากที่มืดแล้ว
    bot(g, P, 'arms');
  };
  if (veil) boxed(c, P, (g) => { draw(g); shade(g, veil, 0.34); }); else draw(c);
}
/** ขอบหน้าเก้าอี้ไข่ทับตัวคนนั่ง */
export function picnicEggLip(c, t, townVeil) {
  const veil = zoneVeil(PICNIC_DX, townVeil);
  c.save(); c.translate(PICNIC_DX, 0);
  if (!veil) drawEggLip(c, t); else onLayer(c, 7966 - 90, GY - 110, 180, 116, 1, (g) => { drawEggLip(g, t); shade(g, veil, 0.86); });
  c.restore();
}
/** (x = พิกัดเมือง) เงาใต้ตัวคนนั่งเบาะโต๊ะกลม (เบาะสูงจากพื้น — เงาทอดบนหญ้าจะหลุดจากตัว) */
export function picnicPad(c, x) {
  const g = c.createRadialGradient(0, 0, 0.12, 0, 0, 1); g.addColorStop(0, 'rgba(92,62,104,.36)'); g.addColorStop(1, 'rgba(92,62,104,0)');
  c.save(); c.translate(x, GY - TABLES[1].sit + 0.8); c.scale(31, 6.2); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
/** เย็น/กลางคืน: โต๊ะที่มีอาหารหรือหุ่นกำลังทำงาน ต้องวาดของบนโต๊ะหลังม่านแสงด้วย (เติมลง sat) */
export function picnicLit(sat) { C()[0].s.forEach((st, si) => { if (st.food.length) sat.add(tableOf(si)); }); if (P?.front) sat.add(P.ti); }

const DX = 29, DY = [-17, -9];   // ตอนดื่ม: แก้วเลื่อนมาใต้คาง ปลายหลอดจ่อปาก (เสื่อ / โต๊ะกลม)
function plates(i, t) {
  const tb = C()[0], out = [];
  for (const si of [i * 2, i * 2 + 1]) {
    const st = tb.s[si], d = side(si), b = st.food.length ? biteOf(st, t) : null;
    st.food.forEach((f, n) => {
      if (!onTable(tb, 0, si, n, t)) return;
      const q = { ...slotAt(si, f.id), id: f.id, d, e: eaten(st, n, t), land: t - f.tb, r: 0 }, k = lift[0][si][n], me = b?.i === n ? b : null;
      if (catOf(f.id).id === 'drink') { q.x += d * DX * k; q.y += (DY[i] + drop(0, si)) * k; q.r = -0.2 * k; }
      else { q.x += d * 5 * k; q.y -= 1.6 * k + (me && me.n && me.u < 0.08 ? Math.sin((me.u / 0.08) * Math.PI) * 1.8 : 0); }
      out.push(q);
    });
  }
  return out.sort((a, b) => a.z - b.z);
}
function front(c, i, t, veil) {
  for (const q of plates(i, t)) {
    const u = clamp(q.land / 260), sq = Math.sin(u * Math.PI) * 0.12;   // วางลงแล้วเด้งนิดเดียว
    c.save(); c.translate(q.x, q.y); c.scale(q.s * (1 + sq) * q.d, q.s * (1 - sq)); if (q.r) c.rotate(q.r); drawDish(c, q.id, q.e); c.restore();
  }
  if (P?.front && P.ti === i) bot(c, P, 'arms');
  if (veil) shade(c, veil, 0.28);
}
/** ชั้นหน้าคนนั่งโต๊ะ: อาหารกับแขนหุ่น */
function fronts(c, camX, vw, sat, veil) {
  const t = now();
  for (const i of sat) {
    const x = TABLES[i].x;
    if (x < camX - 160 || x > camX + vw + 160) continue;
    if (!veil) front(c, i, t); else onLayer(c, x - 140, GY - 212, 280, 236, 1, (g) => front(g, i, t, veil));
  }
}
/** ชั้นบนสุด: กลีบร่วงหน้าตัวน้อง คำที่ลอยเข้าปาก เศษขนม หัวใจ ประกาย ฟองคำพูดหุ่น */
function fx(c, camX, vw, t) {
  if (!picnicSeen(camX, vw)) return;
  drawPicnicAir(c, camX, vw, t);
  D.drawFx(c, (x) => x > camX - 150 && x < camX + vw + 150);
  if (P && P.x > camX - 90 && P.x < camX + vw + 90) drawBotFx(c, P, now());
}

/** รูปน้องหุ่นชูถาดบนแท็บเล็ต (หน้า "จ่ายแล้ว" / เพื่อนชวน) — ใช้ภาพชุดเดียวกับในฉาก ไม่อบใหม่ */
function poster() {
  const k = Math.min(3.6, sceneK() || 2), cv = document.createElement('canvas'), W = 132, H = 172;
  cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, (W / 2) * k, (H - 6) * k);
  drawBot(c, posterPose()); return cv;
}
/** ทดสอบ (dev) */
export const picnicDebug = { ...D.debug, pose: () => P, cam: () => ({ watch, goal, glide }), home: BOT_HOME + PICNIC_DX, stall: STALL.x + PICNIC_DX };
