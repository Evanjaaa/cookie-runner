// src/town/bath/scene.js — ฉากบนผ้าใบของหน้าอาบน้ำ: น้องบนพรม → กระโดดลงอ่าง → ฉีดน้ำ · ฟอกสบู่ก้อน / ปั๊มสบู่เหลว · ถูด้วยฟองน้ำ · ล้างฟอง → กระโดดออกเอง
// (ผู้ใช้ 17 ธ.ค. 2026) · ตัวหนังสือ/ปุ่มเป็น DOM อยู่ใน index.js · ภาพวาดของแต่ละชิ้นอยู่ใน paint.js
// หน่วยเดียวกับหน้าให้อาหาร: 1 u = สูงจอ ÷ 1031 · พิกัดจากมุมซ้ายบน · ฉากไม่รู้จักกระเป๋า/ข้อมูลน้อง — บอกผ่าน on.* เท่านั้น
import { ART, FOAM, FOAM_BASE, HOLES, LEAN, pumpTip, rawImg } from './art.js';
import { createPainter } from './paint.js';
import { createWater } from './water.js';
import { scentOf } from '../../soaps.js';

const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => k * k * (3 - 2 * k);
export const outBack = (k, s = 1.7) => Math.max(0, 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2);   // k = 0 ปัดเศษแล้วติดลบนิดเดียว วาดวงกลมไม่ได้
const rnd = (a, b) => a + Math.random() * (b - a);
/** เลื่อนค่าไปหาเป้าแบบนุ่ม (ออกตัวช้า–เร็ว–ช้า ไม่กระตุกแม้เป้าเปลี่ยนกลางทาง) · st = วินาทีโดยประมาณ */
function damp(o, k, to, st, dt) {
  const vk = `v_${k}`, om = 2 / st, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o[k] - to, t = ((o[vk] || 0) + om * c) * dt;
  o[vk] = ((o[vk] || 0) - om * t) * e;
  o[k] = to + (c + t) * e;
}
/** สปริงเด้งดึ๋งกลับศูนย์ (แบ่งก้าวย่อย — เฟรมตกก็ไม่ระเบิด) */
function spring(o, k, st, d, dt) {
  const v = `v_${k}`, n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n;
  for (let i = 0; i < n; i++) { o[v] = (o[v] || 0) + (-o[k] * st - (o[v] || 0) * d) * h; o[k] += o[v] * h; }
}

export const CAT_H = 352;                 // น้องท่านั่งสูงเท่านี้ที่ขนาด 1
export const CS = [1, 1, 0.96, 0.94, 0.92, 0.9];   // ขนาดน้องต่อหน่วยอ่าง ตามจำนวนน้อง (ตัวเดียว = ใหญ่สุด)
const BASE_Y = 62, WATER_Y = 12;          // เท้าน้อง / ผิวน้ำ (หน่วยอ่าง จากกลางปากอ่าง)
const PITCH = [0, 0, 296, 284, 278, 270];
const GRAV = 1900;
/** ขนาดอ่างตอนเล่น ตามจำนวนน้อง · ปากอ่างอยู่เหนือขอบล่างจออย่างน้อย MOUTH (ผู้ใช้ 17 ธ.ค.: อ่างต่ำลง น้องใหญ่ขึ้นให้เห็นชัด น้องอยู่กลางจอ) */
const TUB_Z = [0, 1.34, 1.3, 1.22, 1.15, 1.08], MOUTH = 300;
/** งานต่อน้องหนึ่งตัว: วินาทีที่น้ำโดนตัว · ระยะถู (หน่วยจอ) — หลายตัว = ต่อตัวสั้นลง · พร้อมกัน = ทั้งอ่างรวมกันนานขึ้นนิด */
const SHOWER_S = [0, 2.6, 2, 1.7, 1.5, 1.35], RUB_D = [0, 2700, 2100, 1800, 1600, 1450], ALL_X = 1.5;
const SPILL = 0.14;                       // เศษน้ำ/ฟองที่กระเด็นไปโดนตัวข้าง ๆ
const RATE = 520;                         // ท่อนน้ำต่อวินาที (รวมทุกรู)
/** ครึ่งความกว้างตัวน้องที่ความสูง y (หน่วยจิบิ 0 = เท้า) — น้ำ/ฟองไหลลงตามรูปหัวกลม → คาง → ตัว */
export const catW = (y) => (y < -112 ? 134 * Math.sqrt(Math.max(0, 1 - ((y + 208) / 124) ** 2)) : 66 + 34 * Math.min(1, (y + 112) / 80));
export const PUMPS = 3;
/** เครื่องมือของแต่ละขั้น */
const TOOL = { wet: 'shower', unbox: null, bar: 'bar', pump: 'pump', scrub: 'sponge', rinse: 'shower', happy: null };
const N = FOAM.length;

/**
 * on: { tap(a) แตะน้องหน้าเลือก · stage(key) เข้าขั้นใหม่ · touch() ลงมือครั้งแรกของขั้น · catDone(a) ตัวนี้ครบขั้นแล้ว
 *       · opened() แกะกล่องเสร็จ · bathed(list) ล้างเสร็จทุกตัว (หักสบู่+บันทึก) · out() ทุกตัวออกจากอ่างแล้ว }
 */
export function createScene({ cv, sfx, on }) {
  const tw = [];
  /** สภาพฉากทั้งหมด (paint.js อ่านอย่างเดียว) */
  const S = {
    T: 0, u: 1, SW: 1830, SH: 1030, dpr: 1, page: 1, stage: null, soap: null, scent: null, ended: false,
    actors: [], queue: [], bits: [], floats: [], drops: [],
    tub: { x: 3000, y: 600, z: 1, tx: 0, ty: 0, tz: 1, n: 1, bump: 0, foam: 0, foamT: 0 },
    /** เครื่องมือในมือ: in 0..1 ลอยเข้ามา · out 0..1 เด้งออก · hx,hy ที่ประจำ (จุดที่ปล่อยล่าสุด) · f นิ้ว */
    L: { k: null, x: 0, y: 0, r: 0, in: 0, out: 0, hold: false, f: null, hx: 0, hy: 0, idle: 0, flow: 0, press: 0, vx: 0, key: false, dist: 0 },
    B: { ph: 'off', y: 0, sq: 0, wob: 0, lid: 0, lidR: 0, bow: 0, up: 0, rot: 0, st: 0, out: false, gone: 0, n: 0, idle: 0 },   // กล่องสบู่ที่กำลังแกะ · up 0..1 สบู่เด้งพ้นกล่อง (rot เอียง · st ยืด+/แบน−) · out เข้ามือแล้ว
    water: createWater(() => rawImg('caustics')),   // ผิวน้ำในอ่าง (คลื่นจริง)
    squirts: [], hint: { k: 0, x: 0, y: 0, kind: '' },
  };
  const { tub, L, B } = S;
  const P = { cat: null, left: 0, cd: 0, still: 0 };   // ขวดปั๊ม: ตัวที่กำลังจะไปหา · ปั๊มที่เหลือ
  const view = { pan: 0, tp: 0 };
  let A0 = 720, seq = 0, busy = false, together = false, touched = false;

  /** รอ s วินาทีของเวลาในฉาก (fn รับ 0..1) */
  const tween = (s, fn = null) => new Promise((ok) => { tw.push({ t: 0, s, fn, ok }); });
  const lift = () => Math.max(0, S.SH - 1031) * 0.3;   // จอสูง (แท็บเล็ต): ยกทั้งชุดขึ้นนิด
  const tubW = (n = tub.n) => (ART.tub.rx[n] + 34) * 2;
  const waterY = () => tub.y + WATER_Y * tub.z + tub.bump;
  const inner = () => (ART.tub.rx[tub.n] - 8) * tub.z;
  const touch = () => { if (!touched) { touched = true; on.touch?.(); } };

  // ═══════════════ ผังหน้า ═══════════════
  function layout() {
    const { SW, SH, actors, queue } = S;
    if (S.page === 1) {
      const n = Math.max(1, actors.length), span = Math.min(SW - (n > 3 ? 190 : 110), n * 620), pitch = span / n;
      const s = Math.min([1, 1.02, 1.02, 1, 0.9, 0.8][n], (pitch - 34) / 330);
      actors.forEach((a, i) => Object.assign(a, { tx: SW / 2 - span / 2 + pitch * (i + 0.5), ty: SH - 306 - lift(), ts: s, pitch }));
      view.tp = 0;
      return;
    }
    const n = queue.length, bag = S.page === 2, W = bag ? SW - A0 : SW, body = ART.tub.bot - ART.tub.y;
    tub.n = n;
    tub.tz = bag ? Math.min(1.16, (W - 70) / tubW(n)) : Math.min(TUB_Z[n], (SW - 340) / tubW(n));
    tub.tx = bag ? A0 + W / 2 - 4 : SW / 2 - (S.stage === 'happy' ? 0 : clamp(tubW(n) * tub.tz / 2 - SW / 2 + 350, 0, 110));   // อยู่กลางจอ · อ่างยาวจนชนที่วางเครื่องมือริมขวาเท่านั้นถึงขยับซ้าย
    tub.ty = SH - lift() - Math.max(body * tub.tz + (bag ? 40 : 12), MOUTH);
    view.tp = bag ? 0.64 : 1;
    queue.forEach((a) => { a.pitch = PITCH[n] ? PITCH[n] * tub.tz : 400; });
  }
  /** ที่นั่งในอ่าง (end = ตำแหน่งปลายทาง ระหว่างอ่างยังเลื่อนเข้ามา) */
  const seat = (a, end) => { const z = end ? tub.tz : tub.z; return { x: (end ? tub.tx : tub.x) + (a.q - (S.queue.length - 1) / 2) * PITCH[S.queue.length] * z, y: (end ? tub.ty : tub.y + tub.bump) + BASE_Y * z, s: CS[S.queue.length] * z }; };
  const floorY = () => S.SH - 118 - lift() * 0.6;

  // ═══════════════ น้อง ═══════════════
  const fresh = (a) => Object.assign(a, { mode: 'mat', wet: 0, gel: 0, inc: 0, prog: 0, done: false, hitT: -9, rubT: -9, foam: FOAM.map(() => ({ f: 0, to: 0, ox: 0, oy: 0, vx: 0, vy: 0 })), runs: [], runT: 0, slips: [], pops: [], popT: 0, fsum: 0, f0: 0, lean: 0, v_lean: 0, sq: 0, v_sq: 0, sy: 1, hop: -9, happy: -9, shake: -9, cap: 0, dirt: clamp((62 - (a.clean ?? 50)) / 55, 0, 1), rot: 0, leap: null, front: false, drip: 0, sparkT: 0, hx: 0 });
  /** จุดสัมผัสอยู่บนน้องตัวไหน (หัว/ตัว) */
  function catAt(x, y, pad) {
    let best = null, bd = 1;
    for (const a of S.queue) {
      if (a.mode !== 'tub') continue;
      const s = a.s, h = ((x - a.x) / (132 * s + pad)) ** 2 + ((y - a.y + 215 * s) / (112 * s + pad)) ** 2, b = ((x - a.x) / (100 * s + pad)) ** 2 + ((y - a.y + 60 * s) / (80 * s + pad)) ** 2, d = Math.min(h, b);
      if (d < bd) { bd = d; best = a; }
    }
    return best;
  }
  /** ฟองขึ้น: เติมจุดที่ใกล้มือก่อน (พิกัดตัวน้อง) จนผลรวมเท่ากับที่ควรมี */
  function growFoam(a, goal, hx, hy, n = N) {
    while (a.fsum < goal - 0.01) {
      let b = -1, bd = 1e9;
      for (let i = 0; i < n; i++) { const q = a.foam[i]; if (q.to >= 1) continue; const d = (hx == null ? 60 : Math.hypot(FOAM[i][0] - hx, FOAM[i][1] - hy)) + q.to * 70 + Math.random() * 70 + (i >= FOAM_BASE ? 90 : 0); if (d < bd) { bd = d; b = i; } }
      if (b < 0) break;
      const v = Math.min(0.16, 1 - a.foam[b].to); a.foam[b].to += v; a.fsum += v;
    }
  }
  /** ฟองหลุด: จุดที่อยู่ใต้น้ำก่อน บนลงล่าง */
  function washFoam(a, goal, hx) {
    while (a.fsum > goal + 0.01) {
      let b = -1, bd = 1e9;
      for (let i = 0; i < N; i++) { const q = a.foam[i]; if (q.to <= 0) continue; const d = (hx == null ? 40 : Math.abs(FOAM[i][0] - hx)) + (FOAM[i][1] + 430) * 0.5 + Math.random() * 60; if (d < bd) { bd = d; b = i; } }
      if (b < 0) { a.fsum = 0; break; }
      const v = Math.min(0.2, a.foam[b].to); a.foam[b].to -= v; a.fsum -= v;
      a.foam[b].vy += 90;
      if (a.slips.length < 9 && Math.random() < 0.34) { const [x, y, r] = FOAM[b]; a.slips.push({ r: clamp(x / Math.max(30, catW(y)), -0.98, 0.98), y, y0: y, v: rnd(20, 60), s: r * rnd(0.55, 0.85), i: b }); } else if (Math.random() < 0.12) suds(a.x + FOAM[b][0] * a.s, a.y + FOAM[b][1] * a.s, 1, a.s);
    }
  }
  /** เดินหน้างานของขั้นนี้ให้น้องหนึ่งตัว v = 0..1 · hx,hy = จุดสัมผัสในพิกัดตัวน้อง */
  function work(a, v, hx = null, hy = null) {
    if (a.done || v <= 0) return;
    const k = a.prog = Math.min(1, a.prog + v);
    if (S.stage === 'wet') a.wet = Math.max(a.wet, k);
    else if (S.stage === 'bar') growFoam(a, lerp(a.f0, 0.74 * FOAM_BASE, k), hx, hy, FOAM_BASE);
    else if (S.stage === 'scrub') { growFoam(a, lerp(a.f0, N, k), hx, hy); a.gel = Math.max(0, Math.min(a.gel, PUMPS * (1 - k * 1.6))); a.dirt = Math.min(a.dirt, 1 - k); } else if (S.stage === 'rinse') { washFoam(a, a.f0 * (1 - k), hx); a.dirt = 0; }
    if (k < 1) return;
    a.done = true; a.hop = S.T; a.v_sq = 3; sfx('pop'); sfx('kitMeow', 1 + (a.bowl % 3) * 0.08); on.catDone(a);
    for (let i = 0; i < 8; i++) spark(a.x + rnd(-110, 110) * a.s, a.y - rnd(120, 330) * a.s);
    if (S.queue.every((q) => q.done)) stageDone();
  }
  /** ลงมือที่น้อง a (พร้อมกัน = ทุกตัวได้เท่ากัน · ไม่พร้อมกัน = กระเด็นไปโดนตัวข้าง ๆ นิดหน่อย) */
  function give(a, v, hx, hy) {
    if (together) { for (const b of S.queue) work(b, v / ALL_X, b === a ? hx : null, b === a ? hy : null); return; }
    const full = a.done;
    work(a, v, hx, hy);
    for (const b of S.queue) if (b !== a && Math.abs(b.q - a.q) === 1) work(b, v * (full ? SPILL * 2 : SPILL));
  }

  // ═══════════════ ขั้นตอน ═══════════════
  async function enter(key) {
    const my = seq;
    S.stage = key; busy = true; touched = false;
    S.queue.forEach((a) => { a.prog = 0; a.done = false; a.f0 = a.fsum; });
    if (TOOL[key]) bring(TOOL[key]);
    on.stage(key);
    await tween(TOOL[key] ? 0.35 : 0.1);
    if (my === seq) busy = false;
  }
  function bring(k) {
    Object.assign(L, { k, in: 0, out: 0, hold: false, f: null, idle: 0, flow: 0, press: 0, r: 0, dist: 0, vx: 0, pop: null, acc: 0 });
    const h = home0(k); L.hx = h.x; L.hy = h.y; L.x = S.SW + 260; L.y = h.y - 60; L.v_x = L.v_y = L.v_r = 0; Object.assign(P, { cat: null, left: 0, cd: 0, still: 0, tap: null });
    sfx('scoop');
  }
  /** ที่รอเริ่มต้น = ริมขวา */
  function home0(k) {
    const top = tub.ty - 250 * tub.tz;
    if (k === 'shower') return { x: S.SW - 205, y: clamp(top + 20, 300, 420) };
    if (k === 'pump') return { x: S.SW - 185, y: clamp(top + 120, 360, 560) };
    return { x: S.SW - 205, y: clamp(tub.ty - 60, 380, 660) };
  }
  async function stageDone() {
    if (busy) return;
    const my = seq, was = S.stage; busy = true;
    release(); sfx('fillDone');
    await tween(0.5); if (my !== seq) return;
    L.out = 0.001; sfx('scoop');   // เครื่องมือเด้งออกไป
    if (was === 'scrub') tub.foamT = 1;
    await tween(0.55); if (my !== seq) return;
    if (was === 'wet') { const box = S.soap.kind === 'bar' && S.soap.fresh; enter(S.soap.kind === 'liq' ? 'pump' : box ? 'unbox' : 'bar'); if (box) dropBox(); } else if (was === 'bar' || was === 'pump') enter('scrub'); else if (was === 'scrub') enter('rinse'); else if (was === 'rinse') finale();
  }
  async function finale() {
    const my = seq, q = S.queue, n = q.length;
    S.stage = 'happy'; on.stage('happy'); tub.foamT = 0.35; layout();
    on.bathed(q.slice());
    await tween(0.35); if (my !== seq) return;
    // สะบัดตัวไล่น้ำ → แห้งฟูวิบวับ → ดีใจ
    q.forEach((a, i) => tween(i * 0.1).then(() => { if (my !== seq) return; a.shake = S.T; sfx('kitShake'); }));
    await tween(0.95 + n * 0.1); if (my !== seq) return;
    q.forEach((a, i) => tween(i * 0.09).then(() => { if (my === seq) cheer(a); }));
    await tween(1.25 + n * 0.09); if (my !== seq) return;
    // กระโดดออกจากอ่างเองทีละตัว ตัวริมก่อน
    const mid = (n - 1) / 2, big = [0, 1.46, 1.38, 1.26, 1.18, 1.12][n], order = q.slice().sort((a, b) => Math.abs(b.q - mid) - Math.abs(a.q - mid)), sp = Math.min(390, (S.SW - 160) / n), fs = Math.min(big, (sp - 16) / 290);   // ออกมาข้างหน้า = ตัวใหญ่ขึ้นนิด
    order.forEach((a, i) => tween(i * 0.24).then(() => { if (my === seq) leap(a, () => ({ x: S.SW / 2 + (a.q - mid) * sp, y: floorY(), s: fs }), 'floor', 0.8); }));
    await tween(0.24 * n + 1.05); if (my !== seq) return;
    S.ended = true; q.forEach((a, i) => tween(i * 0.08).then(() => { if (my === seq) cheer(a, i > 1); }));
    on.out();
  }
  /** กระโดด: ย่อตัว → ลอยโค้ง → ลงแล้วเด้งนุ่ม · ปลายทางเป็นฟังก์ชัน (อ่างยังเลื่อนอยู่) */
  async function leap(a, dst, mode, sec = 0.66) {
    const my = seq, from = a.mode;
    a.sq0 = 0; await tween(0.15, (k) => { if (my === seq) a.sy = 1 - 0.16 * Math.sin(k * Math.PI / 2); }); if (my !== seq) return;
    const x0 = a.x, y0 = a.y, s0 = a.s, h = 170 + Math.abs(dst().y - y0) * 0.25;
    a.mode = 'leap'; a.right = dst().x > x0; a.front = false;
    sfx('kitHop', 1 + (a.bowl % 3) * 0.1);
    if (from === 'tub') { splash(a.x, 9, 0.8); sfx('kitSplash'); }
    await tween(sec, (k) => {
      if (my !== seq) return;
      const d = dst(); a.x = lerp(x0, d.x, k); a.s = lerp(s0, d.s, ease(k)); a.y = lerp(y0, d.y, k) - Math.sin(k * Math.PI) * h;
      a.leap = k < 0.52 ? 'up' : 'down'; a.rot = (a.right ? 1 : -1) * lerp(-0.16, 0.18, k); a.sy = 1 + 0.09 * Math.sin(k * Math.PI); if (mode === 'floor' && k > 0.4) a.front = true;
    });
    if (my !== seq) return;
    Object.assign(a, { leap: null, rot: 0, mode, sy: 1, v_sq: -3.6, hop: -9 });
    if (mode === 'tub') { splash(a.x, 16, 1.15); sfx('kitSplash'); tub.v_bump = (tub.v_bump || 0) + 90; return; }
    sfx('kitLand'); for (let i = 0; i < 6; i++) S.bits.push({ ty: 'spark', x: a.x + rnd(-70, 70), y: a.y, vx: rnd(-170, 170), vy: rnd(-150, -40), g: 500, t: 0, life: 0.5, s: rnd(5, 9), c: '#D8F1FF' });
  }

  // ═══════════════ กล่องสบู่ก้อนใหม่ ═══════════════
  const PEEK = 0.4;   // สบู่โผล่มาแอบดูแค่ครึ่งก้อน
  /** กล่องวางหน้าอ่าง · จำนวนคี่ = เยื้องไประหว่างตัว ไม่บังหน้าน้องตัวกลาง */
  const boxAt = () => { const n = S.queue.length, s = Math.min(n > 1 ? 0.9 : 1.08, 0.98 * tub.z + 0.12); return { x: tub.x + (n % 2 ? (PITCH[n] / 2 || 290) * tub.z : 0), y: S.SH - 64 - lift() - 138 * s + B.y, s }; };   // ใต้กล่องเหลือที่ให้ป้ายบอก
  async function dropBox() {
    const my = seq; Object.assign(B, { ph: 'in', y: -S.SH, sq: 0, wob: 0, lid: 0, lidR: 0, bow: 0, up: 0, rot: 0, st: 0, out: false, gone: 0, n: 0, idle: 0, v_sq: 0, v_wob: 0 });
    await tween(0.5, (k) => { if (my === seq) B.y = -(1 - k * k) * S.SH * 0.85; }); if (my !== seq) return;
    B.y = 0; B.v_sq = -5; sfx('plop'); tub.v_bump = 60; B.ph = 'wait'; S.queue.forEach((a) => { a.hop = S.T; });
  }
  /** แตะกล่อง: ครั้งที่ 1 โบว์คลาย · 2 ฝาเด้งแง้ม · 3 ฝาเปิด สบู่โผล่มาแอบดู ส่ายดุ๊กดิ๊ก แล้วเด้งขึ้นมาเข้ามือ */
  async function tapBox() {
    if (B.ph !== 'wait' || busy) return;
    const my = seq, b = boxAt(); B.idle = 0; B.n++; B.v_wob = B.n % 2 ? 3.4 : -3.4; B.v_sq = -3; touch();
    if (B.n === 1) { sfx('pop'); B.ph = 'move'; await tween(0.5, (k) => { B.bow = k; }); if (my === seq) B.ph = 'wait'; return; }
    if (B.n === 2) { sfx('box'); B.ph = 'move'; puff(b.x, b.y - 110 * b.s, 7); await tween(0.42, (k) => { B.lid = Math.sin(k * Math.PI) * 0.34; B.lidR = Math.sin(k * TAU) * 0.1; }); if (my === seq) { B.lid = 0.05; B.lidR = 0.05; B.ph = 'wait'; } return; }
    B.ph = 'open'; sfx('rip'); sfx('fillDone');
    tween(0.75, (k) => { B.lid = 0.05 + k * 0.95; B.lidR = 0.05 + k * 2.6; });
    puff(b.x, b.y - 120 * b.s, 18); burst(b.x, b.y - 130 * b.s, 18);
    await tween(0.2); if (my !== seq) return;
    // โผล่ครึ่งก้อนมาแอบดู → ส่ายดุ๊กดิ๊ก
    sfx('pop'); B.v_sq = -2;
    await tween(0.42, (k) => { B.up = PEEK * outBack(k, 1.5); B.st = Math.sin(k * Math.PI) * 0.1; }); if (my !== seq) return;
    await tween(0.62, (k) => { const w = Math.sin(k * TAU * 2) * Math.sin(k * Math.PI); B.rot = w * 0.2; B.st = -Math.abs(w) * 0.05; B.up = PEEK + Math.abs(w) * 0.05; }); if (my !== seq) return;
    // ย่อตัวเก็บแรง → ดีดขึ้นทั้งก้อน (ยืดตอนพุ่ง) → เลยจุดนิดแล้วย้อยกลับมาเด้งหยุ่น ๆ
    await tween(0.2, (k) => { B.up = PEEK - ease(k) * 0.14; B.st = -ease(k) * 0.2; B.sq = -ease(k) * 0.07; B.v_sq = 0; }); if (my !== seq) return;
    sfx('yum'); B.v_sq = 4.5; S.queue.forEach((a) => { a.hop = S.T; }); puff(b.x, b.y - 150 * b.s, 10); burst(b.x, b.y - 210 * b.s, 14);
    for (let i = 0; i < 5; i++) S.bits.push({ ty: 'heart', x: b.x + (i - 2) * 58 * b.s, y: b.y - 220 * b.s, vx: (i - 2) * 34, vy: rnd(-210, -130), g: 60, t: -i % 2 * 0.06, life: 1.2, s: rnd(11, 18), c: ['#FF8FBC', '#FFB3D2', '#FF7BAE'][i % 3], w: rnd(0, 6) });
    const u0 = B.up; await tween(0.46, (k) => { const e = 1 - (1 - k) ** 3; B.up = lerp(u0, 1.2, e); B.st = -0.2 * (1 - clamp(k * 6, 0, 1)) + Math.sin(clamp(k * 1.15, 0, 1) * Math.PI) * 0.24; }); if (my !== seq) return;
    await tween(0.3, (k) => { B.up = 1.2 - 0.2 * k * k; B.st = Math.sin(k * Math.PI) * 0.06; }); if (my !== seq) return;
    await tween(0.5, (k) => { const q = Math.sin(k * TAU * 2) * (1 - k) ** 1.4; B.st = -q * 0.17; B.up = 1 - Math.max(0, q) * 0.05; B.rot = Math.sin(k * TAU) * (1 - k) * 0.08; }); if (my !== seq) return;
    on.opened();
    // หมุนติ้วหนึ่งรอบเข้ามือผู้เล่น (ต่อจากที่เดิมพอดี) แล้วกล่องเปล่าค่อย ๆ จางไป
    B.out = true; B.rot = B.st = 0; enter('bar'); L.in = 1; L.x = b.x; L.y = b.y - 275 * b.s; L.pop = S.T;
    await tween(0.35); if (my !== seq) return;
    B.v_sq = -2.5; await tween(0.45, (k) => { B.gone = ease(k); }); if (my === seq) B.ph = 'off';
  }

  // ═══════════════ เครื่องมือ ═══════════════
  const SC = { shower: 0.82, bar: 0.74, sponge: 0.86, pump: 0.66 };
  const toolS = (k = L.k) => SC[k] * clamp(0.72 + tub.z * 0.28, 0.85, 1.06);
  const canWork = () => !busy && L.k && L.in > 0.6 && !L.out && S.stage && TOOL[S.stage] === L.k;
  function release() { L.hold = false; L.f = null; P.left = 0; }   // L.key (กดปุ่มค้าง) ไม่ล้าง — กดค้างยาว ๆ เล่นต่อข้ามขั้นได้
  /** ลากได้ทั่วฉากเหนืออ่าง */
  function zone(x, y) {
    const w = tubW() * tub.z / 2, s = toolS();
    if (L.k === 'shower') return { x: clamp(x, tub.x - w + 40, S.SW - 130), y: clamp(y, 272, tub.y - 20 * tub.z) };   // ไม่ขึ้นไปทับหลอดบอกขั้น
    if (L.k === 'pump') return { x: clamp(x, tub.x - w + 60, S.SW - 120), y: clamp(y, 250 * s + 60, S.SH - 260) };
    return { x: clamp(x, tub.x - w - 40, S.SW - 110), y: clamp(y, 170, S.SH - 150) };
  }
  function stepTool(dt) {
    if (!L.k) return;
    if (L.out) { L.out = Math.min(1, L.out + dt / 0.5); L.y -= dt * (260 + 900 * L.out); L.x += dt * 620 * L.out; L.r += dt * 2.2 * L.out; L.flow = Math.max(0, L.flow - dt * 5); sound(0); if (L.out >= 1) L.k = null; return; }
    L.in = Math.min(1, L.in + dt / 0.55);
    if (L.key && canWork()) autoHand();
    const held = !!(L.hold && L.f), t = held ? zone(L.f.x + L.f.ox, L.f.y + L.f.oy) : zone(L.hx, L.hy), px = L.x, py = L.y;
    if (held) { L.hx = t.x; L.hy = t.y; }
    if (L.k === 'pump') stepPump(dt, t, held);
    const st = held ? 0.085 : L.k === 'pump' && P.cat ? 0.34 : 0.5; damp(L, 'x', t.x, st, dt); damp(L, 'y', t.y + (held ? 0 : Math.sin(S.T * 1.9) * 8), st, dt);
    const dx = L.x - px, dy = L.y - py; L.vx = lerp(L.vx, dx / Math.max(dt, 0.001), 0.25); L.vy = lerp(L.vy || 0, dy / Math.max(dt, 0.001), 0.25);
    L.idle = L.hold || busy || P.left ? 0 : L.idle + dt;
    if (L.k === 'shower') {
      const go = held && canWork(); if (go) { touch(); L.dripT = 2.2; }
      L.flow = clamp(L.flow + (go ? dt / 0.16 : -dt / 0.22), 0, 1);
      damp(L, 'r', (go ? -0.3 : 0) + clamp(L.vx / 5200, -0.16, 0.16), 0.22, dt);
      if (L.flow > 0.1) stepShower(dt); else { L.acc = 0; if (L.dripT > 0) { L.dripT -= dt; if (Math.random() < dt * 5 * L.dripT) drip(); } }
      sound(L.flow);
      return;
    }
    const ln = L.k === 'pump' ? P.lean || 0 : 0; sound(0); damp(L, 'r', LEAN * ln + (clamp(L.vx / 3600, -0.3, 0.3) + (held ? 0 : Math.sin(S.T * 1.3) * 0.04)) * (1 - ln * 0.8), ln ? 0.2 : 0.16, dt);
    if (L.k !== 'pump' && held && canWork()) rub(dx, dy);
  }
  let snd = -1;
  const sound = (v) => { if (v > 0.01 || snd > 0.01) sfx('shower', v); snd = v; };
  /** กดค้างด้วยคีย์บอร์ด: มือลากไปมาให้เองบนตัวที่ยังไม่เสร็จ */
  function autoHand() {
    const a = S.queue.find((q) => !q.done) || S.queue[0]; if (!a) return;
    const k = S.T * 5.2;
    if (L.k === 'pump') { if (!P.left) order(a, PUMPS); L.hold = false; L.f = null; return; }
    L.hold = true; L.f = L.k === 'shower' ? { x: a.x + 120 * toolS() + Math.sin(k * 0.6) * 70 * a.s, y: a.y - 470 * a.s, ox: 0, oy: 0 } : { x: a.x + Math.sin(k * 1.7) * 130 * a.s, y: a.y - (190 + Math.cos(k * 0.9) * 110) * a.s, ox: 0, oy: 0 };
  }

  // ── ฝักบัว ──
  /** หน้าฝักบัวตอนนี้ (กลางรูน้ำ + มุมที่หันไป) */
  const face = () => { const s = toolS('shower'), A = ART.shower, c = Math.cos(L.r), n = Math.sin(L.r), x = (A.fx - A.w / 2) * s, y = (A.fy - A.h / 2) * s; return { x: L.x + x * c - y * n, y: L.y + x * n + y * c, a: A.ang + L.r, s }; };
  function stepShower(dt) {
    const F = face(); L.acc = (L.acc || 0) + RATE * L.flow * dt;
    const nx = -Math.sin(F.a), ny = Math.cos(F.a);
    while (L.acc >= 1) {   // ไล่ทีละรู → แต่ละรูพ่นสม่ำเสมอ เห็นเป็นสายต่อเนื่องจากรูจริง
      L.acc -= 1; L.hole = ((L.hole || 0) + 1) % HOLES.length; const q = HOLES[L.hole], p = hole(F, q), k = q[0] / 84, v = rnd(800, 850), age = (L.acc % 1) / RATE, vx = nx * v + ny * k * 52, vy = ny * v - nx * k * 52;
      S.drops.push({ x: p.x + vx * age, y: p.y + vy * age, vx, vy, t: age, w: rnd(0.8, 1.2), in: rnd(0.5, 0.96), z: 8 - q[1] * 0.9 + rnd(-8, 8) });
    }
  }
  /** รูน้ำ q อยู่ตรงไหนของฉากตอนนี้ */
  const hole = (F, q) => { const c = Math.cos(F.a), n = Math.sin(F.a); return { x: F.x + (q[0] * c - q[1] * n) * F.s, y: F.y + (q[0] * n + q[1] * c) * F.s }; };
  /** ปิดน้ำแล้วยังหยดติ๋ง ๆ จากรูต่ำสุด */
  function drip() { const F = face(), low = HOLES.map((q) => hole(F, q)).sort((a, b) => b.y - a.y), p = low[Math.floor(rnd(0, 6))]; S.drops.push({ x: p.x, y: p.y + 3, vx: 0, vy: 20, t: 0, w: 1.25, in: 0.8, z: rnd(0, 20), drip: true }); }
  function stepDrops(dt) {
    const wy = waterY(), rim = inner(), hits = new Map(), bits = S.bits;
    S.drops = S.drops.filter((d) => {
      d.t += dt; d.vy += GRAV * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      for (const a of S.queue) {
        if (a.mode !== 'tub') continue; const s = a.s, cy = a.y - 212 * s, ex = (d.x - a.x) / (128 * s), ey = (d.y - cy) / (102 * s);
        if (ex * ex + ey * ey < d.in || (d.y > cy + 70 * s && Math.abs(d.x - a.x) < 92 * s)) {
          if (!d.drip) hits.set(a, (hits.get(a) || 0) + 1); a.hx = lerp(a.hx, (d.x - a.x) / s, 0.06);
          const q = Math.random(), side = clamp(ex, -1, 1);   // กระเด็นออกตามความโค้งของหัว
          if (bits.length < MAXB) { if (q < 0.18) bits.push({ ty: 'drop', x: d.x, y: d.y, vx: side * 190 + rnd(-130, 130), vy: rnd(-300, -70), g: 1300, t: 0, life: rnd(0.22, 0.42), s: rnd(2.6, 6) }); else if (q < 0.21) bits.push({ ty: 'mist', x: d.x, y: d.y, vx: side * 60 + rnd(-30, 30), vy: rnd(-50, -10), g: 60, t: 0, life: rnd(0.4, 0.7), s: rnd(20, 38) }); }
          return false;
        }
      }
      if (d.y > wy + d.z * tub.z && Math.abs(d.x - tub.x) < rim) { ripple(d.x, d.z * tub.z, d.drip ? 1.6 : 0.8); if (bits.length < MAXB && Math.random() < (d.drip ? 1 : 0.2)) bits.push({ ty: 'drop', x: d.x, y: wy + d.z * tub.z, vx: rnd(-90, 90), vy: rnd(-240, -120), g: 1300, t: 0, life: 0.3, s: rnd(2.6, 4.6) }); return false; }
      return d.y < S.SH + 30;
    });
    if (!hits.size || !canWork()) return;
    const per = RATE * SHOWER_S[S.queue.length] * 0.9;
    for (const [a, n] of hits) { a.hitT = S.T; give(a, n / per, a.hx, null); }
    if (together) for (const b of S.queue) if (!hits.has(b) && S.T - (b.sprT || 0) > 0.07) { b.sprT = S.T; b.hitT = S.T; toss([...hits.keys()][0], b, 'drop'); }
  }
  /** ละออง/ฟองลอยจากตัวที่กำลังทำไปโดนอีกตัว (โหมดพร้อมกัน) */
  function toss(a, b, ty, i = 0) {
    const x0 = a.x + rnd(-60, 60) * a.s, y0 = a.y - 290 * a.s, x1 = b.x + rnd(-80, 80) * b.s, y1 = b.y - rnd(230, 320) * b.s, t = rnd(0.42, 0.6), gy = 1500;
    if (S.bits.length < MAXB) S.bits.push({ ty, x: x0, y: y0, vx: (x1 - x0) / t, vy: (y1 - y0) / t - 0.5 * gy * t, g: gy, t: 0, life: t, s: ty === 'drop' ? rnd(5, 8) : rnd(14, 24), i, flat: true });
  }

  // ── สบู่ก้อน / ฟองน้ำ ──
  function rub(dx, dy) {
    const d = Math.min(140, Math.hypot(dx, dy)); if (d < 0.4) return;
    const a = catAt(L.x, L.y, 34); if (!a) return;
    touch();
    const hx = (L.x - a.x) / a.s, hy = (L.y - a.y) / a.s; L.dist += d;
    for (const b of together ? S.queue : [a]) { const k = b === a ? 1 : 0.5; b.rubT = S.T; b.v_lean += clamp(dx * 0.0062, -0.16, 0.16) * k; b.v_sq += Math.abs(dy) * 0.0035 * k; }
    give(a, d / RUB_D[S.queue.length], hx, hy);
    L.snd = (L.snd || 0) + d; if (L.snd > 130) { L.snd = 0; sfx('soapRub', L.k === 'sponge' ? 1 : 0); }
    L.bub = (L.bub || 0) + d; if (L.bub < (L.k === 'sponge' ? 62 : 90)) return;
    L.bub = 0; bubbleUp(L.x + rnd(-60, 60), L.y + rnd(-40, 30)); if (Math.random() < 0.6) suds(L.x + rnd(-50, 50), L.y + 20, 1, tub.z);
    if (together) { const b = S.queue[Math.floor(Math.random() * S.queue.length)]; if (b !== a) toss(a, b, 'sud', Math.floor(rnd(0, 6))); }
  }

  // ── ขวดปั๊ม ──
  const nozzle = (r = L.r, p = L.press) => { const s = toolS('pump'), q = pumpTip(r, p); return { x: L.x + q.x * s, y: L.y + q.y * s }; };
  /** ตำแหน่งขวดที่หัวฉีดอยู่เหนือหัวน้องพอดี (คิดตอนเอียงแล้ว ตัวขวดเลยเยื้องไปข้าง ๆ ไม่บังหน้า) */
  const overCat = (a) => { const s = toolS('pump'), q = pumpTip(LEAN, 0), p = a.mode === 'tub' ? a : seat(a, true); return { x: p.x - q.x * s, y: p.y - 352 * p.s - 56 - q.y * s }; };
  const needGel = (a) => !a.done && a.gel + a.inc < PUMPS;
  const order = (a, n) => { P.cat = a; P.left = Math.min(PUMPS, P.left + n); };
  /** ตัวที่หัวฉีดอยู่เหนือหัวตอนนี้ */
  const under = () => { const q = nozzle(LEAN, 0); let b = null, bd = 1e9; for (const a of S.queue) { const d = Math.abs(q.x - a.x); if (d < 125 * a.s + 20 && q.y < a.y - 150 * a.s && d < bd) { bd = d; b = a; } } return b; };
  function stepPump(dt, t, held) {
    P.cd = Math.max(0, P.cd - dt); movePump(dt, t, held);
    const a = under(), go = P.cd > 0 || L.press > 0.02 || (P.cat && Math.hypot(L.x - t.x, L.y - t.y) < 190) || (held && a && needGel(a));   // ถึงหัวน้องแล้วเอียงเต็มที่ · รอเหนือหัวตัวถัดไปเอียงรอไว้หน่อย
    P.lean = busy ? 0 : go ? 1 : a && needGel(a) ? 0.5 : 0;
  }
  const leant = () => Math.abs(L.r - LEAN) < 0.09;
  function movePump(dt, t, held) {
    if (held) {
      P.still = Math.abs(L.f.x - (P.lx ?? L.f.x)) + Math.abs(L.f.y - (P.ly ?? L.f.y)) > 3 ? 0 : P.still + dt; P.lx = L.f.x; P.ly = L.f.y;
      const a = under() || (P.still > 0.2 && !P.moved ? P.tap : null);   // แตะค้างที่ขวดตอนยังอยู่ริมขวา = ขวดลอยไปหาน้องให้เอง
      if (!a || !needGel(a)) return;
      const o = overCat(a); t.x = lerp(t.x, o.x, P.still > 0.2 ? 1 : 0.8); t.y = lerp(t.y, o.y, P.still > 0.2 ? 1 : 0.55);
      if (P.still > 0.2 && canWork() && !P.cd && leant() && Math.abs(nozzle().x - a.x) < 24) squirt(a);   // แตะค้างเหนือหัวน้อง = ปั๊มเองจนครบ 3
      return;
    }
    P.still = 0; P.lx = null;
    if (!P.cat) return;
    if (!needGel(P.cat)) { P.left = 0; P.cat = null; goNext(); return; }
    const o = overCat(P.cat); L.hx = t.x = o.x; L.hy = t.y = o.y;
    if (P.left > 0 && canWork() && !P.cd && leant() && Math.hypot(L.x - o.x, L.y - o.y) < 22) { const a = P.cat; P.left--; if (!P.left) P.cat = null; squirt(a); }
  }
  /** ขวดลอยไปรอเหนือหัวตัวถัดไปที่ยังไม่ครบ */
  const goNext = () => { const a = S.queue.find(needGel); if (a) { const o = overCat(a); L.hx = o.x; L.hy = o.y; } };
  function squirt(a) {
    const my = seq; touch(); P.cd = 0.6; sfx('pump');
    const list = together ? S.queue.filter(needGel) : [a]; list.forEach((b) => { b.inc++; });
    const q = nozzle(); list.forEach((b) => S.squirts.push({ b, x0: q.x, y0: q.y, t: 0, g: 0.2, s: b === a ? 0.42 : 0.68, arc: b === a ? 0 : 150 }));   // g = ช่วงที่เจลปูดออกจากปลายหัวฉีดตามแรงกด แล้วค่อยหยด
    tween(0.2, (k) => { L.press = ease(k); }).then(() => {
      if (my !== seq) return;
      tween(0.3, (k) => { L.press = 1 - outBack(k, 1.1); }).then(() => { if (my === seq && !L.hold && !P.left && !needGel(a)) goNext(); });
    });
  }
  function stepSquirts(dt) {
    S.squirts = S.squirts.filter((q) => {
      q.t += dt; if (q.t < q.g) { const n = nozzle(); q.x0 = n.x; q.y0 = n.y; } if (q.t < q.s) return true;
      const b = q.b; b.gel++; b.inc--; b.v_sq -= 2.4; b.hitT = S.T; sfx('plop');
      const c = scentOf(S.scent).c; for (let i = 0; i < 6; i++) S.bits.push({ ty: 'spark', x: b.x + rnd(-30, 30), y: b.y - 318 * b.s, vx: rnd(-150, 150), vy: rnd(-200, -60), g: 800, t: 0, life: 0.45, s: rnd(5, 9), c: c[i % 2] });
      if (b.gel >= PUMPS) work(b, 1);
      return false;
    });
  }

  // ═══════════════ ประกาย ฟอง หยดน้ำ ═══════════════
  const MAXB = 260;
  function bubbleUp(x, y, s = rnd(12, 34)) { if (S.bits.length < MAXB) S.bits.push({ ty: 'bub', x, y, vx: rnd(-26, 26), vy: rnd(-150, -70), g: -20, t: 0, life: rnd(1.6, 3), s, w: rnd(0, 6) }); }
  function suds(x, y, n, s = 1) { for (let i = 0; i < n && S.bits.length < MAXB; i++) S.bits.push({ ty: 'sud', x: x + rnd(-14, 14), y, vx: rnd(-90, 90), vy: rnd(-120, 10), g: 620, t: 0, life: rnd(0.5, 0.9), s: rnd(14, 30) * s, i: Math.floor(rnd(0, 6)) }); }
  function puff(x, y, n) { for (let i = 0; i < n; i++) bubbleUp(x + rnd(-90, 90), y + rnd(-20, 40), rnd(14, 40)); }
  function spark(x, y) { S.bits.push({ ty: Math.random() < 0.5 ? 'star' : 'spark', x, y, vx: rnd(-60, 60), vy: rnd(-120, -20), g: 120, t: -rnd(0, 0.2), life: rnd(0.5, 0.9), s: rnd(6, 13), c: ['#FFFFFF', '#FFE08A', '#BFEFFF'][Math.floor(rnd(0, 3))] }); }
  function splash(x, n, k = 1) { const y = waterY(); for (let i = 0; i < n; i++) S.bits.push({ ty: 'drop', x: x + rnd(-70, 70) * tub.z, y, vx: rnd(-330, 330) * k, vy: rnd(-620, -240) * k, g: 1700, t: 0, life: rnd(0.45, 0.75), s: rnd(4, 10) }); S.water.poke((x - tub.x) / tub.z, 0, 7 * k, 62); }
  /** น้ำกระเพื่อมที่ x · dy = ห่างจากเส้นน้ำลงมาหาเรา (หน่วยฉาก) */
  function ripple(x, dy, k = 1) { S.water.poke((x - tub.x) / tub.z, dy / tub.z - 8, k); }
  function burst(x, y, n) { for (let i = 0; i < n; i++) { const r = (i / n) * TAU + rnd(-0.2, 0.2), v = rnd(160, 360); S.bits.push({ ty: i % 3 ? 'spark' : 'star', x, y, vx: Math.cos(r) * v, vy: Math.sin(r) * v * 0.7 - 70, g: 420, t: 0, life: rnd(0.5, 0.9), s: rnd(6, 14), c: ['#FFFFFF', '#FFE08A', '#FFC1DA', '#BFF0E4'][i % 4] }); } }
  function cheer(a, quiet) {
    a.hop = S.T; a.happy = S.T; if (!quiet) sfx('kitHappy');
    for (let i = 0; i < 5; i++) S.bits.push({ ty: 'heart', x: a.x + rnd(-100, 100) * a.s, y: a.y - CAT_H * a.s * rnd(0.7, 1), vx: rnd(-30, 30), vy: rnd(-150, -80), g: 0, t: -i * 0.07, life: 1.15, s: rnd(10, 18), c: ['#FF8FBC', '#FFB3D2', '#FF7BAE'][i % 3], w: rnd(0, 6) });
  }
  const float = (a, txt) => S.floats.push({ a, txt, t: 0 });

  // ═══════════════ เดินเวลา ═══════════════
  let first = true;
  /** น้ำที่ไหลลงตามตัว + ฟองหยุ่น ๆ (แต่ละก้อนมีสปริงของตัวเอง ถูกมือดัน/น้ำพาไหล) + เม็ดฟองใสผุดแล้วแตก */
  function stepFoam(a, dt) {
    const inTub = a.mode === 'tub', hit = inTub && S.T - a.hitT < 0.2 && L.k === 'shower', end = -50;
    if (hit && a.runs.length < 11 && (a.runT -= dt) < 0) { a.runT = rnd(0.05, 0.13); const body = Math.random() < 0.34, r = body ? rnd(-0.92, 0.92) : clamp(a.hx / 120 + rnd(-0.8, 0.8), -0.97, 0.97); a.runs.push({ r, y: body ? -106 : -208 - 118 * Math.sqrt(1 - r * r * 0.8), v: rnd(50, 110), w: rnd(0.75, 1.25), p: rnd(0, 6), l: 2, end: body ? end : -116 - 30 * r * r }); }
    for (let i = a.runs.length - 1; i >= 0; i--) {
      const q = a.runs[i]; q.v = Math.min(330, q.v + 400 * dt) * (1 + Math.sin(q.y * 0.09 + q.p) * 0.02); q.y += q.v * dt; q.l = Math.min(64, q.l + q.v * dt * 0.55);
      if (inTub && !q.off && q.y > q.end) { q.off = true; if (q.end === end) ripple(a.x + q.r * catW(end) * a.s, 12 * tub.z, 0.6); else if (S.bits.length < MAXB) S.bits.push({ ty: 'drop', x: a.x + q.r * catW(q.end) * a.s, y: a.y + (q.end + 3) * a.s, vx: 0, vy: 30, g: 900, t: 0, life: 0.6, s: rnd(3.6, 5.6), floor: waterY() + rnd(2, 16), rip: true }); }   // ถึงคาง = หยดลงน้ำ
      if (q.y - q.l > q.end || !inTub) a.runs.splice(i, 1);
    }
    for (let i = a.slips.length - 1; i >= 0; i--) {
      const q = a.slips[i]; q.v = Math.min(230, q.v + 380 * dt); q.y += q.v * dt;
      if (q.y > end + 6 || !inTub) { a.slips.splice(i, 1); if (inTub) ripple(a.x + q.r * catW(end) * a.s, 14 * tub.z, 1); }
    }
    if (a.fsum <= 0.02) { a.pops.length = 0; return; }
    const hand = inTub && (L.k === 'bar' || L.k === 'sponge') && S.T - a.rubT < 0.1, hx = (L.x - a.x) / a.s, hy = (L.y - a.y) / a.s, jump = S.T - a.hop < dt * 1.5 ? 150 : 0;
    for (let i = 0; i < N; i++) {
      const f = a.foam[i]; if (f.f < 0.03 && f.to < 0.03) continue;
      f.vx += (-f.ox * 180 - f.vx * 10 - a.v_lean * FOAM[i][1] * -2.4) * dt; f.vy += (-f.oy * 180 - f.vy * 10) * dt + jump;
      if (hand) { const d = Math.hypot(FOAM[i][0] - hx, FOAM[i][1] - hy); if (d < 96) { const w = (1 - d / 96) * Math.min(1, dt * 16); f.vx = lerp(f.vx, clamp(L.vx / a.s * 0.5, -260, 260), w); f.vy = lerp(f.vy, clamp(L.vy / a.s * 0.5, -220, 220), w); } }
      if (hit) { const d = Math.abs(FOAM[i][0] - a.hx); if (d < 70) f.vy += rnd(0, 900) * dt; }
      f.ox = clamp(f.ox + f.vx * dt, -22, 22); f.oy = clamp(f.oy + f.vy * dt, -20, 26);
    }
    if (a.pops.length < 7 && (a.popT -= dt) < 0) { a.popT = rnd(0.14, 0.42) / Math.min(1, 0.2 + a.fsum / 12); const i = Math.floor(rnd(0, N)); if (a.foam[i].f > 0.5) a.pops.push({ i, t: 0, life: rnd(0.7, 1.7), s: rnd(7, 17), dx: rnd(-0.7, 0.7) * FOAM[i][2], dy: rnd(-0.9, 0.3) * FOAM[i][2] }); }
    for (let i = a.pops.length - 1; i >= 0; i--) if ((a.pops[i].t += dt) > a.pops[i].life) a.pops.splice(i, 1);
    if (inTub && Math.abs(a.v_lean) > 0.5) ripple(a.x + Math.sign(a.v_lean) * 100 * a.s, 10 * tub.z, Math.abs(a.v_lean) * dt * 14);
  }
  function stepCat(a, dt) {
    const pg = S.page, off = pg > 1 && a.q == null;
    damp(a, 'alpha', off ? 0 : a.st === 'ok' || pg > 1 ? 1 : 0.55, off ? 0.18 : 0.3, dt); damp(a, 'glow', a.sel && pg === 1 ? 1 : 0, 0.2, dt); damp(a, 'matA', pg === 1 ? 1 : 0, 0.22, dt);
    damp(a, 'cap', a.sel && pg < 3 && !a.leap ? 1 : 0, a.sel && pg < 3 ? 0.34 : 0.22, dt);
    if (a.mode === 'mat') { damp(a, 'x', a.tx, 0.5, dt); damp(a, 'y', a.ty, 0.5, dt); damp(a, 's', a.ts, 0.5, dt); } else if (a.mode === 'tub') Object.assign(a, seat(a));
    spring(a, 'lean', 150, 9, dt); a.lean = clamp(a.lean, -0.2, 0.2); spring(a, 'sq', 330, 13, dt); a.sq = clamp(a.sq, -0.16, 0.16);
    for (const f of a.foam) if (f.f !== f.to) { f.f += (f.to - f.f) * (1 - Math.exp(-dt * 11)); if (Math.abs(f.f - f.to) < 0.004) f.f = f.to; }
    stepFoam(a, dt);
    if (a.mode !== 'tub' && a.mode !== 'floor') return;
    const sh = S.T - a.shake;
    if (sh < 0.85) { a.wet = Math.min(a.wet, Math.max(0, 1 - sh / 0.8)); for (let i = 0; i < 2; i++) if (S.bits.length < MAXB) { const r = rnd(0, TAU); S.bits.push({ ty: 'drop', x: a.x + Math.cos(r) * 120 * a.s, y: a.y - 200 * a.s + Math.sin(r) * 90 * a.s, vx: Math.cos(r) * 420, vy: Math.sin(r) * 300 - 120, g: 1000, t: 0, life: 0.42, s: rnd(4, 8) }); } }
    // น้ำหยดจากคาง/แก้ม
    if (a.wet > 0.3 && a.mode === 'tub' && (a.drip -= dt * (S.T - a.hitT < 0.4 ? 5 : 1)) < 0 && S.bits.length < MAXB) { a.drip = rnd(0.25, 0.7); S.bits.push({ ty: 'drop', x: a.x + rnd(-96, 96) * a.s, y: a.y - rnd(118, 138) * a.s, vx: 0, vy: 30, g: 900, t: 0, life: 0.5, s: rnd(4.5, 7), floor: waterY() + rnd(2, 16), rip: true }); }
    if (S.stage === 'happy' && a.wet < 0.1 && (a.sparkT -= dt) < 0) { a.sparkT = rnd(0.12, 0.3); spark(a.x + rnd(-130, 130) * a.s, a.y - rnd(40, 340) * a.s); }
  }
  function step(dt) {
    S.T += dt;
    for (let i = tw.length - 1; i >= 0; i--) { const w = tw[i]; w.t += dt; const k = w.s ? Math.min(1, w.t / w.s) : 1; w.fn?.(k); if (k >= 1) { tw.splice(i, 1); w.ok(); } }
    const away = () => S.SW + tubW(Math.max(1, tub.n)) * 0.7;
    if (first) {   // เปิดหน้า/เปลี่ยนขนาดจอ = วางเข้าที่ทันที ไม่ต้องเลื่อน
      first = false; layout(); Object.assign(tub, { x: S.page === 1 ? away() : tub.tx, y: S.page === 1 ? S.SH * 0.6 : tub.ty, z: tub.tz, v_x: 0, v_y: 0, v_z: 0 }); view.pan = view.tp;
      for (const a of S.actors) { if (a.mode === 'mat') Object.assign(a, { x: a.tx, y: a.ty, s: a.ts, v_x: 0, v_y: 0, v_s: 0 }); else if (a.mode === 'floor') a.y = floorY(); }
    }
    damp(tub, 'x', S.page === 1 ? away() : tub.tx, 0.62, dt); if (S.page > 1) { damp(tub, 'y', tub.ty, 0.62, dt); damp(tub, 'z', tub.tz, 0.62, dt); } damp(view, 'pan', view.tp, 0.8, dt);
    spring(tub, 'bump', 240, 10, dt); damp(tub, 'foam', tub.foamT, 1.1, dt);
    for (const a of S.actors) stepCat(a, dt);
    if (S.page === 3) {
      stepTool(dt); stepSquirts(dt); spring(B, 'sq', 330, 12, dt); spring(B, 'wob', 260, 7, dt);
      if (B.ph === 'wait' && !busy) { B.idle += dt; if (B.idle > 7 || (L.key && B.idle > 0.5)) tapBox(); } else B.idle = 0;
      if (['bar', 'scrub', 'rinse'].includes(S.stage)) { const m = Math.min(1, S.queue.reduce((s, a) => s + a.fsum, 0) / (S.queue.length * N)); tub.foamT = S.stage === 'rinse' ? 0.35 + 0.65 * m : Math.max(tub.foamT, Math.min(1, m * 1.15)); }
    } else sound(0);
    stepDrops(dt);
    if (S.page > 1 && tub.n) {
      S.water.fit(ART.tub.rx[tub.n] - 8, 40, S.queue.filter((a) => a.mode === 'tub').map((a) => ({ x: (a.q - (tub.n - 1) / 2) * PITCH[tub.n], y: -8, rx: 92 * CS[tub.n], ry: 18 })));
      if (Math.random() < dt * 0.7) ripple(tub.x + rnd(-0.8, 0.8) * inner(), rnd(4, 36) * tub.z, 0.7);
      S.water.step(dt);
    }
    S.bits = S.bits.filter((b) => { b.t += dt; if (b.t < 0) return true; b.vy += (b.g || 0) * dt; b.x += b.vx * dt + (b.ty === 'bub' ? Math.sin(b.w + b.t * 2.6) * 34 * dt : 0); b.y += b.vy * dt; if (b.floor && b.y > b.floor) { if (b.rip) ripple(b.x, b.floor - waterY(), 0.6); return false; } if (b.t >= b.life) { if (b.ty === 'bub' && Math.random() < 0.35) sfx('bubblePop'); return false; } return true; });
    S.floats = S.floats.filter((f) => (f.t += dt) < 1.7);
  }

  // ═══════════════ นิ้ว / เมาส์ ═══════════════
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / S.u, (e.clientY - r.top) / S.u]; };
  let ptr = null, sx0 = 0, sy0 = 0, t0 = 0;
  cv.addEventListener('pointerdown', (e) => {
    if (S.ended || (e.button && e.button !== 0)) return;
    const [x, y] = at(e);
    if (S.page === 1) { const a = S.actors.find((q) => Math.abs(x - q.x) < 165 * q.s && y < q.y + 60 * q.s && y > q.y - CAT_H * q.s - 14); if (a) on.tap(a); return; }
    const onTool = L.k && !L.out && Math.hypot(x - L.x, y - L.y) < 215 * toolS() + 24;
    if (!onTool && tub.dx && Math.hypot(x - tub.dx, y - tub.dy) < 56 * tub.z) { tub.quack = S.T; sfx('boop'); ripple(tub.dx, 20, 1.6); return; }   // บีบเป็ด
    if (S.page === 2 || (S.stage === 'happy' && !busy)) { const a = catAt(x, y, 10); if (a) { a.hop = S.T; a.v_sq = 2; sfx('kitMeow', 1 + (a.bowl % 3) * 0.08); } return; }
    if (B.ph === 'wait') { const b = boxAt(); if (Math.abs(x - b.x) < 260 * b.s && Math.abs(y - b.y) < 260 * b.s) tapBox(); return; }
    if (!L.k || L.out) return;
    if (ptr != null) { if (!e.isPrimary) return; release(); }   // นิ้วที่สองไม่แย่งของ · นิ้วหลักกดใหม่ทั้งที่ยังจำนิ้วเก่า = สัญญาณปล่อยหาย เริ่มใหม่
    if (!onTool && !(y > tub.y - 620 * tub.z && Math.abs(x - tub.x) < tubW() * tub.z * 0.6)) return;
    e.preventDefault(); ptr = e.pointerId; sx0 = x; sy0 = y; t0 = S.T; P.moved = false; try { cv.setPointerCapture(ptr); } catch { /* นิ้วหลุดไปแล้ว */ }
    // แตะที่อื่นนอกตัวเครื่องมือ = มันลอยมาหานิ้ว (ฝักบัว: ให้น้ำลงตรงนิ้ว)
    let d = onTool ? { ox: L.x - x, oy: L.y - y } : L.k === 'shower' ? { ox: 150 * toolS(), oy: -210 * toolS() } : L.k === 'pump' ? { ox: -pumpTip(LEAN, 0).x * toolS(), oy: 60 } : { ox: 0, oy: 0 };
    if (L.k === 'pump') {
      P.left = 0; P.cat = null; P.still = 0; P.lx = null; const c = onTool ? under() : catAt(x, y, 30); P.tap = c && needGel(c) ? c : onTool ? S.queue.find(needGel) || null : null;
      if (!onTool && P.tap) { const o = overCat(P.tap); d = { ox: o.x - x, oy: o.y - y }; }
    }
    L.hold = true; L.key = false; L.f = { x, y, ...d };
  });
  cv.addEventListener('pointermove', (e) => { if (e.pointerId !== ptr || !L.f) return; const [x, y] = at(e); if (Math.hypot(x - sx0, y - sy0) > 14) P.moved = true; L.f.x = x; L.f.y = y; });
  const up = (e) => {
    if (e.pointerId !== ptr) return; ptr = null; if (!L.hold) return;
    const quick = S.T - t0 < 0.3 && !P.moved && e.type === 'pointerup'; L.hold = false; L.f = null;
    if (L.k !== 'pump' || L.out) return;
    if (quick && P.tap && needGel(P.tap)) order(P.tap, 1);   // แตะหนึ่งที = ปั๊มหนึ่งครั้ง
    else { const a = under(); if (a && !needGel(a)) goNext(); }
  };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  const draw = createPainter({ cv, S, toolS, boxAt, face, waterY, inner, canWork, tubW });
  const api = {
    get u() { return S.u; }, get SW() { return S.SW; }, get SH() { return S.SH; }, get pan() { return view.pan; }, get actors() { return S.actors; }, get queue() { return S.queue; }, get stage() { return S.stage; },
    get prog() { const q = S.queue; return q.length && S.stage ? q.reduce((s, a) => s + (S.stage === 'pump' ? Math.min(PUMPS, a.gel) / PUMPS : a.prog), 0) / q.length : 0; },
    get hint() { return S.hint; }, get busy() { return busy; }, get tub() { return tub; }, get state() { return { S, L, B, P, busy, together }; },
    resize(W, H, d, a0) { S.u = Math.min(H / 1031, W / 1760); S.SW = W / S.u; S.SH = H / S.u; S.dpr = d; A0 = a0 / S.u; cv.width = Math.round(W * d); cv.height = Math.round(H * d); layout(); first = true; if (L.k && !L.hold) { const h = home0(L.k); L.hx = h.x; L.hy = h.y; } },
    /** แสงของรอบนี้ (care-light.js) */
    setLight(L) { S.light = L; },
    setCats(list) { S.actors = list.map((c) => fresh({ ...c, x: 0, y: 0, s: 1, alpha: 1, glow: 0, sel: false, q: null, m0: {}, m1: {} })); S.queue = []; first = true; },
    select(a, v) { a.sel = v; a.v_sq = v ? 2.4 : -1.4; if (v) { a.meow = S.T; a.hop = S.T - 0.45; } },
    shake(a) { a.v_lean = 1.6; tween(0.12).then(() => { a.v_lean = -1.6; }); },
    /** หน้า 2: อ่างเลื่อนเข้ามา น้องที่เลือกกระโดดลงอ่าง */
    toTub(list) {
      seq++; const my = seq; S.page = 2; S.ended = false; busy = false; S.stage = null; S.queue = list.slice(); S.queue.forEach((a, i) => { a.q = i; }); tub.foam = tub.foamT = 0; layout();
      Object.assign(tub, { z: tub.tz, y: tub.ty, x: S.SW + tubW() * tub.tz * 0.6, v_x: 0, v_y: 0, v_z: 0 });
      S.queue.forEach((a, i) => tween(0.3 + i * 0.13).then(() => { if (my === seq) leap(a, () => seat(a, true), 'tub', 0.72); }));
    },
    /** เริ่มอาบ: s = { id, kind, scent, fresh ต้องแกะกล่องไหม } */
    start(s) { seq++; const my = seq; S.page = 3; S.soap = s; S.scent = s.scent; together = false; tw.length = 0; S.queue.forEach((a) => { if (a.mode !== 'tub') Object.assign(a, { mode: 'tub', leap: null, rot: 0, front: false }); a.sy = 1; }); layout(); tween(0.5).then(() => { if (my === seq) enter('wet'); }); },
    setTogether(v) { together = v; },
    back() { seq++; S.page = 1; S.stage = null; S.ended = false; busy = false; together = false; tw.length = 0; S.bits = []; S.floats = []; S.drops = []; S.water.calm(); S.squirts = []; release(); L.k = null; L.key = false; B.ph = 'off'; ptr = null; S.scent = null; tub.foam = tub.foamT = 0; for (const a of S.actors) { a.q = null; a.sel = false; fresh(a); } S.queue = []; layout(); for (const a of S.actors) Object.assign(a, { x: a.tx, y: a.ty, s: a.ts, v_x: 0, v_y: 0, v_s: 0 }); },
    hold(v) { if (S.page !== 3) return; L.key = v; if (!v && ptr == null) { L.hold = false; L.f = null; } },
    float, cheer, step, draw, layout,
  };
  return api;
}
