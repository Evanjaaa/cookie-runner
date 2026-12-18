// src/town/feed/scene.js — ฉากบนผ้าใบของหน้าให้อาหาร: โต๊ะ · ชาม · น้อง · ถุงข้าวเม็ดที่เทได้จริง · เขียงหั่นปลา
// (ผู้ใช้ 17 ธ.ค. 2026 "เป็นหน้าสัมผัสให้ผู้เล่นได้เหมือนเทข้าวให้น้องแมวจริง ๆ") · ตัวหนังสือ/ปุ่มทั้งหมดเป็น DOM อยู่ใน index.js
//
// หน่วย: 1 u = สูงจอ ÷ 1030 · พิกัดจากขอบบนซ้ายของจอ · SW×SH = ขนาดจอเป็นหน่วย · ของบนโต๊ะเกาะขอบล่าง (SH − …)
// ฉากไม่รู้จักกระเป๋า/ข้อมูลน้อง — ถามและบอกผ่าน on.* เท่านั้น
import { catSprite, tickSprites, BOX_W, FOOT, PAD } from './cat-sprites.js';
import { ART, img, kibbleSheet, pileSlots, LINE_Y, KB, MOUND } from './art.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);
const outBack = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
const rnd = (a, b) => a + Math.random() * (b - a);
/** เลื่อนค่าไปหาเป้าแบบนุ่ม (ออกตัวช้า–เร็ว–ช้า ไม่กระตุกแม้เป้าเปลี่ยนกลางทาง) · st = วินาทีโดยประมาณ */
function damp(o, k, to, st, dt) {
  const vk = `v_${k}`, om = 2 / st, x = om * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), c = o[k] - to, t = ((o[vk] || 0) + om * c) * dt;
  o[vk] = ((o[vk] || 0) - om * t) * e;
  o[k] = to + (c + t) * e;
}
const heartPath = (g, s) => { g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.15, -s * 0.75, -s * 1.15, 0, -s * 0.38); g.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.5, -s * 0.15, 0, s * 0.9); };
const starPath = (g, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };

const POUR_S = 3.1;          // เทหนึ่งถ้วยกี่วินาที
const GRAV = 2500;
const CAT_H = 352;           // น้องท่านั่งสูงเท่านี้ที่ขนาด 1
const INK = '#7A1F9A';

/**
 * on: { tap(a) แตะชามหน้าเลือก · meals(menu) เทได้อีกกี่มื้อ · frac() กล่องเหลือเท่าไร 0..1 · served(a, menu) เต็มชามแล้ว
 *       · progress(g) เทไปแล้วกี่กรัม (รวมทุกชามที่กำลังเท) · empty(menu) ของหมด · allDone() ครบทุกชาม · touch() เริ่มเท/หั่นครั้งแรก · cut(n) }
 */
export function createScene({ cv, sfx, on }) {
  const g = cv.getContext('2d');
  let u = 1, SW = 1830, SH = 1030, dpr = 1, A0 = 720;
  let T = 0, page = 1, kind = null, menu = null, together = false, ending = false, locked = false;
  let actors = [], queue = [], floats = [], bits = [], drops = [];
  let light = null, SHADE = [1, 0.62, 0.2, 0].map((v) => `rgba(104,58,146,${v})`), CLOTH = [0.75, 0.34, 0].map((v) => `rgba(150,50,70,${v})`), live = true;   // แสงห้อง (care-light.js) + สีเงา · live = ภาพพร้อมวาดแล้ว
  const tw = [];
  const table = { x: 0, y: 0, s: 1 };
  const view = { pan: 0 };
  const K = { tilt: 0, x: 0, y: 0, r: 0, s: 1, in: 0, rip: 0, menu: null, next: undefined, hold: false, emit: 0, acc: 0, flow: false, idle: 0, jolt: 0 };
  const C = { on: 0, ph: 'off', cuts: 0, off: [0, 0, 0, 0], drop: 0, por: [1, 1], knife: 0, kin: 0, kx: 0, ky: 0, lines: [0, 0, 0], hand: null, park: null, drag: null, over: null, hit: 0, food: 'fish', idle: 0, auto: false, squash: 0, fly: [] };
  let seq = 0;   // เลขรอบ — งานค้าง (รอหั่น/รอเลื่อนชาม) ของรอบก่อนทิ้งไปเองเมื่อเปลี่ยนเมนู/กลับหน้าแรก

  /** รอ s วินาทีของเวลาในฉาก (fn รับ 0..1) */
  const tween = (s, fn = null) => new Promise((ok) => { tw.push({ t: 0, s, fn, ok }); });

  // ═══════════════ ผังหน้า ═══════════════
  const spread = (n, i, a, b) => a + (b - a) * ((i + 0.5) / n);
  /** ปลายทางของทุกชิ้นตามหน้าปัจจุบัน */
  function layout() {
    const lift = Math.max(0, SH - 1031) * 0.3;   // จอสูง (แท็บเล็ต): ยกทั้งชุดขึ้นนิดให้อยู่กลางสายตา
    const list = ending || page === 1 ? (ending ? actors.filter((a) => a.q != null) : actors) : actors;
    if (page === 1 || ending) {
      // 4-5 ตัว: เว้นขอบข้างกว้างขึ้น ของทุกชิ้นเล็กลงตามกัน มีช่องว่างระหว่างน้อง (ผู้ใช้ 17 ธ.ค. "5 ตัวดูแน่นไป ปรับให้เล็กลงและสมส่วน")
      const n = Math.max(1, list.length), span = Math.min(SW - (n > 3 ? 250 : 80), n * 720), pitch = span / n, side = !ending && pitch >= 660;
      const s = Math.min(side ? 0.92 : [0.9, 0.9, 0.9, 0.86, 0.8, 0.73][n], (pitch - 60) / 420);
      table.tx = SW / 2; table.ts = clamp((SW - 90) / 2120, 0.8, 0.98); table.ty = SH - 404 - lift;
      list.forEach((a, i) => {
        const x = spread(n, i, SW / 2 - span / 2, SW / 2 + span / 2), bot = SH - (n > 3 ? 258 : 242) - lift;
        Object.assign(a, { tx: x, ty: bot, ts: s, side, pitch });
        a.cat.tx = side ? x - 236 : x; a.cat.ts = side ? 0.66 : s * 0.78; a.cat.ty = side ? table.ty + 34 : bot - (ending ? 252 : 214) * s;
      });
      view.tp = ending ? 0.5 : 0;
      return;
    }
    view.tp = 1;
    const W = SW - A0, q = queue, n = q.length;
    if (kind === 'cut') {
      table.tx = A0 + W / 2; table.ts = 1.06; table.ty = SH - 452 - lift;
      const pitch = (W - 40) / n, s = Math.min(0.66, (pitch - 18) / 420);
      q.forEach((a, i) => {   // ลำดับเสิร์ฟ = ขวาสุดก่อน
        const x = spread(n, n - 1 - i, A0 + 20, SW - 20);
        Object.assign(a, { tx: x, ty: SH - 426 - lift, ts: s, pitch });
        a.cat.tx = x; a.cat.ts = Math.min(0.62, s * 0.96); a.cat.ty = a.ty - 178 * s;
      });
      C.ty = SH - 280 - lift; C.s = Math.min(0.8, (W - 60) / 860);
      C.tx = A0 + (n > 1 ? Math.max(W / 2, Math.min(W - 430 * C.s - 12, 352 + 430 * C.s)) : W / 2);   // หลายตัว: เว้นที่ซ้ายเขียงให้กรอบรายละเอียด
      return;
    }
    table.tx = A0 + W / 2 + 10; table.ts = Math.max(0.74, (W * 1.05) / 2120); table.ty = SH - 302 - lift;
    const bot = SH - 156 - lift;
    if (together) {
      const right = SW - clamp(W * 0.2, 225, 300), pitch = n > 1 ? Math.min(430, (right - A0 - 24) / (n - 0.08)) : 400, s = Math.min(0.86, (pitch - 16) / 420);
      q.forEach((a, i) => {
        const x = right - i * pitch;
        K.px = right;
        Object.assign(a, { tx: x, ty: bot, ts: s, pitch });
        a.cat.ts = Math.min(0.62, pitch / 430); a.cat.tx = x - pitch * 0.5 - (n === 2 ? 8 : 0); a.cat.ty = table.ty + 44;
      });
      return;
    }
    const px = Math.min(SW - 385, A0 + W * 0.645), cur = q.findIndex((a) => !a.fed);
    K.px = px;
    q.forEach((a, i) => {
      const k = cur < 0 ? -1 - (n - 1 - i) : i - cur;   // 0 = ใต้ถุง · >0 = รอคิวฝั่งซ้าย · <0 = เต็มแล้วเลื่อนไปขวา
      if (k === 0) { Object.assign(a, { tx: px, ty: bot, ts: 0.86, pitch: 400 }); a.cat.tx = px - 276; a.cat.ts = 0.66; a.cat.ty = table.ty + 42; }
      else if (k > 0) { const x = px - 470 - (k - 1) * 270; Object.assign(a, { tx: x, ty: bot - 12, ts: 0.56, pitch: 250 }); a.cat.tx = x - 46; a.cat.ts = 0.46; a.cat.ty = table.ty + 36; }
      else { const x = px + 345 + (-k - 1) * 250; Object.assign(a, { tx: x, ty: bot - 8, ts: 0.6, pitch: 250 }); a.cat.tx = x; a.cat.ts = 0.5; a.cat.ty = table.ty + 8; }
    });
  }
  const curA = () => queue.find((a) => !a.fed) || null;
  const freeA = () => queue.find((a) => !a.fed && !a.taking) || null;   // ชามที่ยังไม่มีของกำลังลอยไปหา
  /** ชามที่กำลังเทรอบนี้ (พร้อมกัน = ทุกชามที่ยังว่าง) — ตัวแรก = ใต้ปากถุง */
  const pourSet = () => (together ? queue.filter((a) => !a.fed) : [curA()].filter(Boolean));
  const opening = (a) => a.y - (ART.bowl.bot - ART.bowl.oy) * a.s;
  const settled = (a) => Math.abs(a.x - a.tx) < 5 && Math.abs(a.s - a.ts) < 0.02;

  // ═══════════════ ถุงข้าว ═══════════════
  const bagArt = () => ART[K.menu?.art] || ART['pouch-s'];
  /** ปากถุงที่ฉีกแล้ว (หน่วยภาพถุง จากกลางถุง) — ถุงเอียงซ้าย ข้าวไหลออกที่ปลายปากด้านซ้ายซึ่งต่ำสุด · ตรงกับ pouch() ใน tools/feed-art/items.js (ปาก y = 54 จากขอบบน กว้างถึง 20+22 จากขอบข้าง) */
  const spout = (A, k = 0) => [-A.w / 2 + 44 + k * 70, -A.h / 2 + 56];
  // ผู้ใช้ 17 ธ.ค.: "เลื่อนถุงข้าวแมวเล่นไปมาได้ เฉพาะโซนที่อาหารเม็ดลงจาน ไม่ต้องฟิกว่าอยู่แค่ริมขวา"
  //   K.cx,cy = กลางถุงตอนนี้ · K.f = นิ้ว (+ระยะจากนิ้วถึงกลางถุง) · K.home = จุดที่ปล่อยถุงไว้ล่าสุด (ไม่ดีดกลับมุมขวา)
  const tall = () => Math.max(0, SH - 1031) * 0.3;
  const bagDims = () => { const A = bagArt(), bs = 0.82 * (A.k || 1) * (together && queue.length > 3 ? 0.9 : 1), pr = -(60 + 20 * (1 - clamp(on.frac(), 0, 1))) * Math.PI / 180, [sx, sy] = spout(A), lx = sx * bs, ly = sy * bs; return { A, bs, pr, mx: lx * Math.cos(pr) - ly * Math.sin(pr), my: lx * Math.sin(pr) + ly * Math.cos(pr) }; };
  const bagDefault = () => ({ x: Math.min((K.px ?? A0 + (SW - A0) * 0.64) + 236, SW - 158), y: SH - 655 - tall() });
  /** โซนของปากถุงที่ข้าวลงจานพอดี (พร้อมกัน = ตั้งแต่ชามซ้ายสุดถึงขวาสุด) */
  function pourZone() {
    const set = pourSet(); if (!set.length) return null;
    const q = set[0].ts, w = ART.bowl.rx * 0.74 * q, xs = set.map((a) => a.tx), by = Math.min(opening({ y: SH - 156 - tall(), s: q }) - 262, SH - 560 - tall());
    return { x0: Math.min(...xs) - w, x1: Math.max(...xs) + w, y0: by - 190, y1: by + 46, rest: opening({ y: SH - 156 - tall(), s: q }) + LINE_Y * q - 18 };
  }
  function stepBagPos(dt) {
    const D = bagDims(), df = bagDefault(), z = pourZone(); if (K.cx == null) { K.cx = df.x; K.cy = df.y; K.v_cx = K.v_cy = 0; }
    let t = K.hold && K.f ? { x: K.f.x + K.f.ox, y: K.f.y + K.f.oy } : K.home || df;
    if (z) t = K.want ? { x: clamp(t.x, z.x0 - D.mx, Math.max(z.x0 - D.mx, Math.min(SW - 188, z.x1 - D.mx))), y: clamp(t.y, z.y0 - D.my, z.y1 - D.my) }
      : { x: clamp(t.x, Math.max(A0 + 150, z.x0 - 40), Math.max(df.x, Math.min(SW - 158, z.x1 - D.mx))), y: clamp(t.y, SH - 800 - tall(), Math.max(df.y, z.rest - D.A.h / 2 * D.bs)) };
    if (K.hold && K.f) K.home = t;
    damp(K, 'cx', t.x, K.hold && K.f ? 0.09 : 0.34, dt); damp(K, 'cy', t.y, K.hold && K.f ? 0.09 : 0.34, dt);
  }
  function bagPose() {
    const D = bagDims(), k = ease(clamp(K.tilt, 0, 1)), df = K.cx == null ? bagDefault() : { x: K.cx, y: K.cy };
    return { x: df.x, y: df.y - Math.sin(k * Math.PI) * 18, r: lerp(Math.sin(T * 1.25) * 0.028, D.pr, k), s: D.bs };
  }
  const bagPoint = (lx, ly) => { const c = Math.cos(K.r), s = Math.sin(K.r); return [K.x + (lx * c - ly * s) * K.s, K.y + (lx * s + ly * c) * K.s]; };

  function stepPour(dt) {
    const a = curA(), set = pourSet(), ready = kind === 'pour' && a && K.menu && K.in > 0.97 && !locked && settled(a);
    const want = ready && K.hold && K.emit < N && (K.emit > 0 || on.meals(K.menu) >= set.length);
    if (ready && K.hold && !K.emit && on.meals(K.menu) < set.length && !K.warned) { K.warned = true; on.empty(K.menu, set.length); }
    K.want = want;
    damp(K, 'tilt', want ? 1 : 0, want ? 0.34 : 0.42, dt);
    if (want && K.rip < 1) { if (!K.rip) { sfx('rip'); burst(...bagPoint(0, -bagArt().h / 2 + 12), 9); } K.rip = Math.min(1, K.rip + dt / 0.14); }
    const mouth = want ? bagPoint(...spout(bagArt()))[0] : 0, z = want && pourZone();
    const flow = want && K.tilt > 0.8 && mouth > z.x0 - 46 && mouth < z.x1 + 46;
    if (flow !== K.flow) { K.flow = flow; if (flow) { on.touch(); set.forEach((q) => { q.eager = true; }); } }
    if (flow) {
      K.acc += dt * (N / POUR_S) * Math.min(1, (K.tilt - 0.8) / 0.12);
      while (K.acc >= 1 && K.emit < N) {
        K.acc -= 1;
        if (!K.emit) K.pool = Array.from({ length: N }, (_, i) => i);
        // ข้าวลงชามที่อยู่ใต้ปากถุง ตรงจุดที่ใกล้ปากถุงที่สุดของชั้นที่กำลังเต็ม → ลากไปไหน กองก็ขึ้นตรงนั้นก่อน
        const b = set.reduce((p, q) => (Math.abs(q.x - mouth) < Math.abs(p.x - mouth) ? q : p)), S = SLOT[b.bowl % 5];
        let best = 0, bd = 1e9; for (let j = 0; j < Math.min(22, K.pool.length); j++) { const d = Math.abs(b.x + S[K.pool[j]].x * b.s - mouth) + j * 3 + Math.random() * 30; if (d < bd) { bd = d; best = j; } }
        const i = K.pool.splice(best, 1)[0]; K.emit++; dropKibble(b, i);
        for (const q of set) if (q !== b) q.pops.push({ i, t: -0.3 - Math.random() * 0.14 });   // ชามอื่นในโหมดพร้อมกัน: เต็มขึ้นเท่ากัน
      }
    }
    K.idle = K.hold || K.emit ? 0 : K.idle + dt;
    // ครบถ้วย: เม็ดสุดท้ายลงครบทุกชาม
    if (a && K.emit >= N && set.every((q) => q.land >= N)) {
      K.emit = 0; K.acc = 0; locked = true;
      fillDone(set);
    }
  }
  const N = pileSlots(1).length;
  const SLOT = [1, 2, 3, 4, 5].map(pileSlots);

  function dropKibble(a, i) {
    // เม็ดเกิดที่ปากถุง (วาดทับถุง) แล้วไหลพ้นขอบปากออกมาเอง ไม่ลอยออกมาจากอากาศ (ผู้ใช้ 18 ธ.ค. เหมือนน้ำฝักบัวออกจากรู)
    const s = SLOT[a.bowl % 5][i], A = bagArt(), [sx, sy] = spout(A, Math.random() ** 2), [x0, y0] = bagPoint(sx, sy + rnd(-10, 4));
    const x1 = a.x + s.x * a.s, y1 = opening(a) + s.y * a.s, vy = rnd(-60, 40);
    const t1 = (-vy + Math.sqrt(vy * vy + 2 * GRAV * Math.max(40, y1 - y0))) / GRAV;
    drops.push({ a, i, x0, y0, vx: (x1 - x0) / t1, vy, t: 0, t1, r: rnd(0, TAU), vr: rnd(-9, 9), to: s.r, img: s.i, k: s.k });
    // เศษกระเด็นออกนอกชามนาน ๆ เม็ด (ไม่นับปริมาณ)
    if (Math.random() < 0.035) bits.push({ ty: 'crumb', x: a.x + rnd(-120, 120) * a.s, y: opening(a) - 30, vx: rnd(130, 330) * (Math.random() < 0.5 ? -1 : 1), vy: rnd(-420, -260), g: 1900, floor: a.y + rnd(2, 22), t: 0, life: 1.5, r: 0, vr: rnd(-12, 12), img: s.i, s: KB * 0.62 * a.s });
  }
  function land(a, i) {
    const s = SLOT[a.bowl % 5][i];
    a.land++; a.done.push(i);
    stamp(a, s);
    a.vbump = (a.vbump || 0) + 1.1;
  }
  let lastTick = 0;
  function stepDrops(dt) {
    let hit = null;
    drops = drops.filter((d) => {
      d.t += dt;
      if (d.t < d.t1) return true;
      land(d.a, d.i); hit = d.a;
      return false;
    });
    if (hit) {
      if (T - lastTick > 0.042) { lastTick = T; sfx('kibbleTick', hit.land / N); }
      on.progress(gramNow());
    }
    for (const a of actors) {
      if (!a.pops.length) continue;
      a.pops = a.pops.filter((p) => { p.t += dt; if (p.t < 0.2) return true; land(a, p.i); return false; });
    }
  }
  /** กรัมที่เทลงไปแล้วแต่ยังไม่ครบถ้วย (รวมทุกชามของรอบนี้) */
  const gramNow = () => { const set = pourSet(), a = set[0]; return a ? (a.land / N) * 100 * set.length : 0; };

  async function fillDone(set) {
    const my = seq;
    const list = set.slice();
    sfx('fillDone');
    list.forEach((a, i) => { a.fed = K.menu || menu; a.fedAt = T + i * 0.05; a.eager = false; a.vbump = 5; burst(a.x, opening(a) + LINE_Y * a.s * 0.6, 12); on.served(a, a.fed); });
    await tween(0.16);
    list.forEach((a, i) => tween(0.1 * i).then(() => cheer(a)));
    await tween(0.95 + list.length * 0.08);
    if (my !== seq) return;
    locked = false;
    next();
  }
  function next() {
    if (!curA()) { on.allDone(); return; }
    layout(); on.turn();
    if (on.meals(K.menu) <= 0) on.empty(K.menu, 1);
  }

  // ── แกะกล่องใหม่ / สลับเมนู ──
  function swapBag(m, from) {
    const bring = () => { K.menu = m; K.home = null; K.cx = null; K.rip = 0; K.in = 0; K.warned = false; K.from = from || { x: A0 - 260, y: SH * 0.45 }; };
    if (K.menu && K.in > 0.1) { K.next = m; K.nextFrom = from; K.bring = bring; } else if (m) bring(); else K.menu = null;
  }
  function stepBag(dt) {
    if (K.next !== undefined) { K.in = Math.max(0, K.in - dt / 0.2); if (K.in === 0) { const b = K.bring, m = K.next; K.next = undefined; if (m) b(); else K.menu = null; } } else if (K.menu) K.in = Math.min(1, K.in + dt / 0.5);
  }

  // ═══════════════ หั่นปลา ═══════════════
  const PIECE_OF = [0, 0, 1, 1];   // ชิ้นที่ 1-2 = มื้อแรก · 3-4 = มื้อที่สอง
  const pieceX = (i, side) => (ART.cutX[i + side] - 0.5) * ART.fish.w;
  const boardHit = (x, y) => Math.abs(x - C.tx) < 360 * C.s + 60 && Math.abs(y - C.ty) < 190 * C.s + 40;
  function putFish(half) {
    C.food = menu.art; C.cuts = half ? 3 : 0; C.lines = half ? [1, 1, 1] : [0, 0, 0]; C.ky = 0; C.hand = C.park = C.drag = C.over = C.again = null; C.old = !!half; C.por = half ? [0, 1] : [1, 1]; C.off = half ? [0, 0, 18, 30] : [0, 0, 0, 0]; C.offT = C.off.slice();
    C.drop = 0; C.ph = 'in'; C.kx = cutAt(0);
    const my = seq;
    return tween(0.46, (k) => { C.drop = k; if (k > 0.62 && !C.thud) { C.thud = true; C.hit = 1; sfx('plop'); } }).then(() => { C.thud = false; if (my === seq) C.ph = half ? 'serve' : 'cut'; });
  }
  const cutAt = (i) => (ART.cutX[Math.min(3, i + 1)] - 0.5) * ART.fish.w;
  /** ตำแหน่งรอยหั่น j บนปลาตอนนี้ (ขยับตามชิ้นที่แยกไปแล้ว) */
  const lineX = (j) => cutAt(j) + (C.off[j] + C.off[j + 1]) / 2;
  /** รอยที่ยังไม่หั่น: ใกล้ x ที่สุด (ไม่ระบุ = ซ้ายสุด) */
  const nextLine = (x = null) => [0, 1, 2].filter((j) => !C.lines[j]).sort((p, q) => (x == null ? p - q : Math.abs(lineX(p) - x) - Math.abs(lineX(q) - x)))[0];
  const hotLine = () => nextLine(C.hand ? C.hand.x : C.park ? C.park.x : null);
  async function chop(fast = 1, j = nextLine()) {
    if (C.ph !== 'cut' || C.busy || j == null) return;
    C.busy = true; C.idle = 0; on.touch();
    const my = seq, x0 = C.kx, y0 = C.ky;
    await tween(0.13 * fast, (k) => { C.knife = k * k; C.kx = lerp(x0, lineX(j), ease(k)); C.ky = lerp(y0, 0, k); });
    if (my !== seq) { C.busy = false; return; }
    C.lines[j] = 1; C.cuts++; C.park = null; C.hit = 1; sfx('chop', C.cuts); on.cut(C.cuts);
    const cx = C.tx + lineX(j) * C.s;
    for (let i = 0; i < 7; i++) bits.push({ ty: 'spark', x: cx + rnd(-12, 12), y: C.ty + rnd(-70, 60) * C.s, vx: rnd(-190, 190), vy: rnd(-260, -60), g: 700, t: 0, life: 0.55, s: rnd(5, 10), c: ['#FFFFFF', '#FFE08A', '#FFC1DA'][i % 3] });
    const n = [0, C.lines[0], C.lines[0] + C.lines[1], C.cuts]; C.offT = n.map((q) => q * 12 - C.cuts * 6);
    queue.forEach((a) => { if (!a.fed) a.perk = T; });
    await tween(0.06 * fast);
    tween(0.2 * fast, (k) => { C.knife = 1 - ease(k); });
    await tween(0.2 * fast);
    if (my !== seq || C.cuts < 3) { C.busy = false; return; }
    // ครบสามรอย: แยกเป็นสองกอง กองละหนึ่งมื้อ
    C.hand = null; C.ph = 'split'; C.offT = [-46, -34, 34, 46]; sfx('pop');
    await tween(0.34 * fast);
    C.busy = false;
    if (my === seq) C.ph = 'serve';
  }
  /** ตักหนึ่งมื้อจากเขียงลงชาม */
  const trayX = (p) => C.tx + (p ? 150 : -150) * C.s, trayY = () => C.ty - 14 * C.s;
  async function serve(p, a, from = null) {
    if (C.ph !== 'serve' || !C.por[p] || !a || a.fed || a.taking) return;
    const my = seq, sx = from ? from.x : trayX(p), sy = from ? from.y : trayY(), arc = from ? 46 : 170;
    on.touch(); C.por[p] = 0; a.taking = true; a.bed = 0.001; a.food = C.food; a.eager = true; sfx('scoop');
    tween(0.24, (k) => { a.bed = Math.max(0.001, outBack(k, 2.2)); });
    const f = { p, x: sx, y: sy, s: C.s, r: 0, food: C.food }; C.fly.push(f);
    await tween(from ? 0.26 : 0.5, (k) => {
      const e = ease(k), x1 = a.x, y1 = opening(a) - 30 * a.s;
      f.x = lerp(sx, x1, e); f.y = lerp(sy, y1, e) - Math.sin(k * Math.PI) * arc; f.s = lerp(C.s, a.s * 0.62, e); f.r = Math.sin(k * Math.PI) * (x1 > sx ? 0.35 : -0.35) * (from ? 0.3 : 1);
    });
    C.fly = C.fly.filter((q) => q !== f);
    if (my !== seq && !actors.includes(a)) return;
    a.got = p; a.taking = false; a.eager = false; a.vbump = 7; a.fed = menu || a.fed || { dish: C.food }; a.fedAt = T;
    sfx('plop'); burst(a.x, opening(a) - 40 * a.s, 12);
    on.served(a, a.fed);
    cheer(a);
    afterServe();
  }
  async function afterServe() {
    const my = seq;
    if (C.fly.length || queue.some((a) => a.taking)) return;
    if (!curA()) { C.drag = C.over = null; C.ph = 'done'; await tween(0.9); if (my === seq) on.allDone(); return; }
    on.turn();
    if (C.por[0] || C.por[1]) return;
    C.ph = 'wait';
    await tween(0.3);
    if (my !== seq) return;
    if (on.meals(menu) <= 0) { C.ph = 'none'; on.empty(menu, 1); return; }
    await putFish(on.half(menu) > 0);
    if (my === seq && together) runAuto();
  }
  /** โหมดพร้อมกัน: ตัวแรกผู้เล่นหั่นเอง แล้วเสิร์ฟให้ทุกชาม · ตัวถัดไปหั่นให้เองรัว ๆ */
  async function runAuto() {
    const my = seq;
    await tween(0.34);   // รอให้มีดลอยมาถึงก่อน
    // ⚠ มีดติดจังหวะที่ผู้เล่นแตะอยู่ (busy) chop จะคืนทันที — ต้องรอหนึ่งจังหวะ ไม่งั้นวนไม่รู้จบจนหน้าค้าง
    while (C.ph === 'cut' && my === seq) { if (C.busy) await tween(0.04); else await chop(0.55); }
    if (my === seq) autoServe();
  }
  async function autoServe() {
    const my = seq;
    while (C.ph === 'split' || C.busy) { await tween(0.05); if (my !== seq) return; }
    for (const p of [0, 1]) { const a = queue.find((q) => !q.fed && !q.taking); if (C.ph === 'serve' && C.por[p] && a) { serve(p, a); await tween(0.16); if (my !== seq) return; } }
  }
  async function tapBoard(x) {
    if (kind !== 'cut' || locked || C.on < 0.9) return;
    if (C.ph === 'cut' && C.busy) { C.again = { x, seq }; return; }   // แตะรัวตอนมีดยังหั่นอยู่ = จำไว้หั่นต่อให้เลย
    if (C.ph === 'cut') { const my = seq; await chop(1, nextLine(x == null ? null : (x - C.tx) / C.s)); const q = C.again; C.again = null; if (q && q.seq === seq && C.ph === 'cut' && C.cuts < 3) { tapBoard(q.x); return; } if (my === seq && together && C.cuts >= 3) autoServe(); return; }
    if (C.ph === 'serve') { const p = x == null ? (C.por[0] ? 0 : 1) : x < C.tx ? 0 : 1; serve(C.por[p] ? p : 1 - p, freeA()); }
  }
  function stepCut(dt) {
    damp(C, 'on', kind === 'cut' ? 1 : 0, 0.3, dt);
    // มีดลอยเข้ามานุ่ม ๆ หลังปลาลงเขียง / ลอยออกเมื่อหั่นครบ (ผู้ใช้ 17 ธ.ค.: เดิมโผล่ทันที) · กดหั่นก่อนมาถึง = รีบเข้าที่
    damp(C, 'kin', C.ph === 'cut' ? 1 : 0, C.busy ? 0.12 : 0.5, dt);
    C.hit = Math.max(0, C.hit - dt / 0.22);
    if (C.offT) for (let i = 0; i < 4; i++) C.off[i] += (C.offT[i] - C.off[i]) * (1 - Math.exp(-dt * 16));
    if (C.ph === 'cut' && !C.busy) {   // มีดตามนิ้ว · ปล่อยไว้ตรงไหนอยู่ตรงนั้น · ยังไม่แตะ = รอเหนือรอยแรกที่ยังไม่หั่น
      const h = C.hand || C.park, tx = h ? clamp(h.x - 30, -280, 280) : lineX(nextLine()), ty = h ? clamp(h.y + 46, -70, 110) : 0;
      damp(C, 'kx', tx, C.hand ? 0.08 : 0.26, dt); damp(C, 'ky', ty, C.hand ? 0.08 : 0.26, dt);
    } else C.v_kx = C.v_ky = 0;
    C.idle = C.busy || C.ph === 'in' || C.hand || C.drag ? 0 : C.idle + dt;
  }

  // ═══════════════ ดีใจ / ประกาย ═══════════════
  function cheer(a, quiet) {
    a.cat.hop = T; a.happy = T;
    if (!quiet) sfx('kitMeow', 1 + (a.bowl % 3) * 0.08);
    for (let i = 0; i < 5; i++) bits.push({ ty: 'heart', x: a.cat.x + rnd(-70, 70) * a.cat.s * 1.5, y: a.cat.y - CAT_H * a.cat.s * rnd(0.7, 1), vx: rnd(-30, 30), vy: rnd(-150, -80), g: 0, t: -i * 0.07, life: 1.15, s: rnd(10, 18), c: ['#FF8FBC', '#FFB3D2', '#FF7BAE'][i % 3], w: rnd(0, 6) });
  }
  function burst(x, y, n) {
    for (let i = 0; i < n; i++) { const r = (i / n) * TAU + rnd(-0.2, 0.2), v = rnd(140, 300); bits.push({ ty: i % 3 ? 'spark' : 'star', x, y, vx: Math.cos(r) * v, vy: Math.sin(r) * v * 0.7 - 70, g: 420, t: 0, life: rnd(0.5, 0.8), s: rnd(6, 13), c: ['#FFFFFF', '#FFE08A', '#FFC1DA', '#BFF0E4'][i % 4] }); }
  }
  /** ตัวหนังสือลอยเหนือน้อง (EXP) */
  function float(a, txt) { floats.push({ a, txt, t: 0 }); }

  // ═══════════════ เดินเวลา ═══════════════
  let first = true;
  function step(dt) {
    T += dt;
    for (let i = tw.length - 1; i >= 0; i--) { const w = tw[i]; w.t += dt; const k = w.s ? Math.min(1, w.t / w.s) : 1; w.fn?.(k); if (k >= 1) { tw.splice(i, 1); w.ok(); } }
    if (first) { layout(); Object.assign(table, { x: table.tx, y: table.ty, s: table.ts }); view.pan = view.tp; for (const a of actors) { Object.assign(a, { x: a.tx, y: a.ty, s: a.ts }); Object.assign(a.cat, { x: a.cat.tx, y: a.cat.ty, s: a.cat.ts }); } first = false; }
    const st = page === 1 ? 0.5 : 0.42;
    damp(table, 'x', table.tx, 0.55, dt); damp(table, 'y', table.ty, 0.5, dt); damp(table, 's', table.ts, 0.5, dt); damp(view, 'pan', view.tp, 0.75, dt);
    for (const a of actors) {
      const gone = page === 2 && a.q == null, al = gone ? 0 : a.st === 'ok' || page === 2 ? 1 : 0.5;
      damp(a, 'alpha', al, gone ? 0.16 : 0.3, dt);
      damp(a, 'x', a.tx, st, dt); damp(a, 'y', a.ty, st, dt); damp(a, 's', a.ts, st, dt);
      damp(a.cat, 'x', a.cat.tx, st * 1.08, dt); damp(a.cat, 'y', a.cat.ty, st * 1.08, dt); damp(a.cat, 's', a.cat.ts, st * 1.08, dt);
      damp(a, 'glow', (a.sel && page === 1) || C.over === a ? 1 : 0, 0.2, dt);
      // ชามเด้งดึ๋งแบบวุ้น (สปริง)
      a.vbump = (a.vbump || 0) + (-a.bump * 420 - (a.vbump || 0) * 15) * dt; a.bump = clamp(a.bump + a.vbump * dt, -0.12, 0.16);
      a.vwob = (a.vwob || 0) + (-a.wob * 300 - (a.vwob || 0) * 9) * dt; a.wob += a.vwob * dt;
    }
    if (page === 2 && !ending) { stepBag(dt); stepPour(dt); stepCut(dt); } else { damp(C, 'on', 0, 0.25, dt); K.in = Math.max(0, K.in - dt / 0.25); damp(K, 'tilt', 0, 0.3, dt); }
    stepDrops(dt);
    stepBagPos(dt); const p = bagPose(); K.s = p.s;
    const e = outBack(clamp(K.in, 0, 1), 1.1), fr = K.from || p;
    K.x = lerp(fr.x, p.x, e) + (K.flow ? Math.sin(T * 47) * 1.6 : 0); K.y = lerp(fr.y, p.y, e) - Math.sin(clamp(K.in, 0, 1) * Math.PI) * 90 + Math.sin(T * 1.9) * 7 * (1 - K.tilt); K.r = p.r + (K.flow ? Math.sin(T * 41) * 0.014 : 0) + (1 - clamp(K.in, 0, 1)) * -0.5;
    bits = bits.filter((b) => { b.t += dt; if (b.t < 0) return true; b.vy += (b.g || 0) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.vr) b.r += b.vr * dt; if (b.floor && b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.34; b.vx *= 0.5; b.vr *= 0.4; if (Math.abs(b.vy) < 40) { b.vy = 0; b.g = 0; b.vx = 0; b.vr = 0; } } return b.t < b.life; });
    floats = floats.filter((f) => (f.t += dt) < 1.5);
  }

  // ═══════════════ วาด ═══════════════
  const unit = () => g.setTransform(u * dpr, 0, 0, u * dpr, 0, 0);
  const pileRes = () => Math.min(2.4, u * dpr * 1.0);
  const PW = 2 * ART.bowl.rx + 90, PH = MOUND + 150;
  /** ผืนกองข้าวของชาม (ประทับทีละเม็ด ไม่ต้องวาดเม็ดเดิมซ้ำทุกเฟรม) */
  function pileOf(a) {
    const r = pileRes();
    if (a.pile && a.pileR === r) return a.pile;
    a.pile = document.createElement('canvas'); a.pileR = r; a.pile.width = Math.ceil(PW * r); a.pile.height = Math.ceil(PH * r);
    for (let i = 0; i < a.land; i++) stamp(a, SLOT[a.bowl % 5][a.done[i] ?? i], a.pile);
    return a.pile;
  }
  function kib(c, i, x, y, r, s) { const sh = kibbleSheet(); if (!sh) return; const q = ART.kibble.cell; c.save(); c.translate(x, y); c.rotate(r); c.drawImage(sh, i * q, 0, q, q, -s / 2, -s / 2, s, s); c.restore(); }
  function stamp(a, s, to) {
    const p = to || pileOf(a);
    if (!to && p._n === a.land) return;   // ผืนเพิ่งสร้างใหม่ = ประทับครบแล้ว
    const c = p.getContext('2d'), r = a.pileR || pileRes();
    c.setTransform(r, 0, 0, r, (PW / 2) * r, (MOUND + 50) * r);
    kib(c, s.i, s.x, s.y, s.r, KB * s.k);
  }
  const shadowEl = (x, y, rx, ry, a) => { g.save(); g.globalAlpha *= a; const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, CLOTH[0]); q.addColorStop(0.6, CLOTH[1]); q.addColorStop(1, CLOTH[2]); g.translate(x, y); g.scale(rx, ry); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };

  /** เงานุ่มสีม่วงพลัมหลังน้อง: แถบเงาเหนือขอบโต๊ะ (ช่องว่างระหว่างตัว) + เงาฟุ้งหลังตัว + เงาสองข้างโต๊ะ — ให้น้องตัดกับครัว (ผู้ใช้ 17 ธ.ค. ส่งแบบจุดลงเงา) */
  const shade = (x, y, rx, ry, a) => { if (a <= 0.005) return; g.save(); g.globalAlpha = a; const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, SHADE[0]); q.addColorStop(0.45, SHADE[1]); q.addColorStop(0.75, SHADE[2]); q.addColorStop(1, SHADE[3]); g.translate(x, y); g.scale(rx, ry); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  function drawShade() {
    const s = table.s, hw = (ART.table.w / 2 - 34) * s, fy = table.y + (ART.table.front - ART.table.back) * s;
    shade(table.x, table.y - 6, hw * 1.02, 190, 0.2);
    for (const sg of [-1, 1]) shade(table.x + sg * hw, (fy + SH) / 2 + 20, 120, (SH - fy) * 0.5 + 170, 0.25);
    for (const a of actors) if (a.alpha > 0.01) shade(a.cat.x, a.cat.y - CAT_H * a.cat.s * 0.5, 215 * a.cat.s + 22, 235 * a.cat.s + 14, 0.22 * a.alpha);
  }
  function drawTable() { const A = ART.table, s = table.s, im = img('table'); if (im) g.drawImage(im, table.x - (A.w / 2) * s, table.y - A.back * s, A.w * s, A.h * s); }
  /** แสงเข้าตัวน้องจากทางไหน (หน้าต่างอยู่หลังโต๊ะ · หน้าเทอาหารกล้องเลื่อนไปขวา แสงจึงมาจากซ้าย) — คิดจากที่นั่งปลายทาง ปัดเป็นขั้น ภาพน้องไม่ต้องทำใหม่ระหว่างเลื่อน */
  const LT = {};
  function litOf(a) {
    if (!(light?.a > 0)) return null;
    const R = ART.kitchen, k = Math.max(1, SH / R.h), q = Math.round(clamp((R.wx * k - 40 - (R.w * k - SW - 80) * view.tp - a.cat.tx) / 720, -0.75, 0.75) * 4) / 4;
    return LT[q]?.L === light ? LT[q] : (LT[q] = { ux: q, L: light });
  }
  function drawCat(a) {
    if (a.alpha < 0.01 || !(a.cat.s > 0)) return;
    const c = a.cat, t = T * 60 + a.bowl * 137, hop = T - c.hop, hk = hop < 0.9 ? Math.abs(Math.sin(clamp(hop / 0.45, 0, 2) * Math.PI)) * (hop < 0.45 ? 1 : 0.5) : 0;
    const hap = T - a.happy < 1.7 || ending, sleepy = a.st === 'wait' && page === 1;
    const perk = T - (a.perk ?? -9) < 0.35, p = kind === 'pour' && (K.flow || K.tilt > 0.4) && page === 2;
    const fx = { ear: (a.sel || a.eager ? 0.05 : 0) + (perk ? Math.sin((T - a.perk) * 18) * 0.12 : 0) };
    if (hap) { fx.open = hop < 1.3 ? 0 : undefined; fx.mouth = hop < 1.3 ? 0.55 + Math.sin(T * 14) * 0.25 : 0; } else if (page === 2 && !a.fed) {
      const lick = a.eager && Math.sin(T * 7 + a.bowl) > 0.5;
      fx.gaze = p ? { x: clamp((K.x - c.x) / 500, -1, 1), y: clamp((a.eager ? 0.2 : -0.8), -1, 1) } : kind === 'cut' ? { x: clamp((C.tx - c.x) / 500, -1, 1), y: 0.9 } : { x: clamp((a.x - c.x) / 260, -1, 1), y: 0.7 };
      if (lick) fx.mouth = 0.32;
      fx.puppy = a.eager ? 1 : 0;
    } else if (a.meow != null && T - a.meow < 0.75) fx.mouth = Math.sin(((T - a.meow) / 0.75) * Math.PI) * 1.05;
    g.save();
    g.globalAlpha *= a.alpha;
    // ตัวน้อง = ภาพสำเร็จจาก cat-sprites.js (แปะซ้ำ ไม่วาดเส้นใหม่ทุกเฟรม) · ทำภาพที่ขนาดปลายทาง ระหว่างย่อ/ขยายยืดภาพเดิม
    const faded = a.alpha < 0.98, k = u * dpr, to = c.ts || c.s;
    const sp = catSprite(c, { lit: litOf(a), look: a.look, t, px: to * k, sleep: sleepy, right: page === 2 && kind === 'pour' && c.x < a.x - 10, shadow: faded ? 0 : 20 * k, ear: fx.ear, open: fx.open, mouth: fx.mouth, gaze: fx.gaze, puppy: fx.puppy });
    if (sp) {
      const z = (c.s * k) / sp.px, px = (v) => Math.round(v * k) / k, w = (sp.cv.width / k) * z, h = (sp.cv.height / k) * z, x0 = px(c.x - (BOX_W / 2 + PAD) * c.s), y0 = px(c.y - (FOOT + PAD) * c.s - hk * 62);
      if (!faded) g.drawImage(sp.cv, x0, y0, w, h);
      else {   // จางทั้งตัวเป็นชิ้นเดียว + ตัดส่วนที่ชามบังออก (ชามก็จางด้วย ไม่งั้นเห็นตัวน้องทะลุชาม)
        const W = Math.ceil(w * k), H = Math.ceil(h * k), f = (c.cv ??= document.createElement('canvas')); if (f.width !== W || f.height !== H) { f.width = W; f.height = H; }
        const q = f.getContext('2d'), B = ART.bowl; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(sp.cv, 0, 0, W, H);
        q.globalCompositeOperation = 'destination-out'; q.setTransform(k, 0, 0, k, (a.x - x0) * k, (a.y - y0) * k); q.scale(a.s, a.s); q.translate(-B.ox, -B.bot);
        for (const n of ['back', 'front']) { const im = img(`bowl-${a.bowl % 5}-${n}`); if (im) q.drawImage(im, 0, 0, B.w, B.h); }
        g.drawImage(f, x0, y0, w, h);
      }
    }
    if (sleepy) { g.fillStyle = INK; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = ((T * 0.42 + i / 3) % 1); g.globalAlpha = a.alpha * Math.sin(k * Math.PI) * 0.9; g.font = `700 ${18 + k * 18}px Mali, sans-serif`; g.fillText('z', c.x - 92 * c.s * 1.2 - k * 34, c.y - CAT_H * c.s * 0.86 - k * 62); } }
    g.restore();
  }
  const bowlIn = (a) => { const B = ART.bowl; g.translate(a.x, a.y); g.rotate(a.wob); g.scale(a.s * (1 + a.bump), a.s * (1 - a.bump)); g.translate(-B.ox, -B.bot); };
  function drawBowl(a) {
    if (a.alpha < 0.01) return;
    const B = ART.bowl, i = a.bowl % 5, back = img(`bowl-${i}-back`), front = img(`bowl-${i}-front`);
    const cast = light ? light.a : 0; shadowEl(a.x + (6 + 22 * cast) * a.s, a.y - 4, (190 + 8 * cast) * a.s, 34 * a.s, 0.55 * a.alpha);   // แสงมาจากซ้าย เงาทอดไปขวา
    if (a.glow > 0.01) {   // เลือกแล้ว: วงแสงมิ้นต์ใต้ชาม
      g.save(); g.translate(a.x, a.y - 22 * a.s); g.scale(1, 0.3); g.globalAlpha = a.glow * (0.8 + Math.sin(T * 4) * 0.12);
      const q = g.createRadialGradient(0, 0, 120 * a.s, 0, 0, 262 * a.s); q.addColorStop(0, 'rgba(120,240,214,.95)'); q.addColorStop(0.55, 'rgba(150,246,226,.5)'); q.addColorStop(1, 'rgba(170,250,235,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 262 * a.s, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 7 * a.s; g.setLineDash([26 * a.s, 20 * a.s]); g.lineDashOffset = -T * 40; g.beginPath(); g.arc(0, 0, 222 * a.s, 0, TAU); g.stroke(); g.restore();
    }
    const al = a.alpha;
    g.save(); g.globalAlpha = al; bowlIn(a); if (back) g.drawImage(back, 0, 0, B.w, B.h);
    if (a.land) g.drawImage(pileOf(a), B.ox - PW / 2, B.oy - MOUND - 50, PW, PH);
    for (const p of a.pops) { if (p.t < 0) continue; const s = SLOT[i][p.i], k = p.t / 0.2; kib(g, s.i, B.ox + s.x, B.oy + s.y - (1 - k * k) * 70, s.r, KB * s.k * (0.5 + k * 0.5)); }
    if (a.bed || a.got != null) dishIn(a);
    g.restore();
    // เม็ดที่ร่วงลงมาถึงปากชามแล้ว: อยู่หลังขอบหน้าชาม (ช่วงที่ยังอยู่เหนือชามวาดทับถุงใน drawDrops)
    for (const d of drops) if (d.a === a && dropY(d) >= opening(a)) drawDrop(d);
    if (front) { g.save(); g.globalAlpha = al; bowlIn(a); g.drawImage(front, 0, 0, B.w, B.h); g.restore(); }
    if (page === 2 && !ending && a.q != null && (a.fed || together || a === curA())) drawLine(a);
  }
  const dropY = (d) => d.y0 + d.vy * d.t + 0.5 * GRAV * d.t * d.t;
  const drawDrop = (d) => kib(g, d.img, d.x0 + d.vx * d.t, dropY(d), lerp(d.r, d.to, d.t / d.t1) + d.vr * (1 - d.t / d.t1), KB * d.k * d.a.s);
  /** เม็ดที่กำลังไหลออกจากปากถุง: ชั้นบนถุง (ผู้ใช้ 18 ธ.ค.) จนกว่าจะลงถึงปากชาม */
  function drawDrops() { for (const d of drops) if (dropY(d) < opening(d.a) && d.a.alpha >= 0.01) drawDrop(d); }
  /** ข้าวรอง + ชิ้นปลาในชาม */
  function dishIn(a) {
    const B = ART.bowl, b = img(`bed-${a.food}`), k = a.bed || 1, w = 344, h = w * (ART.bed.h / ART.bed.w);
    if (b) g.drawImage(b, B.ox - (w / 2) * k, B.oy + 26 - h * 0.74 * k, w * k, h * k);
    if (a.got != null) { g.save(); g.translate(B.ox, B.oy - 34); portion(a.food, a.got, 0.6, true); g.restore(); }
  }
  /** หนึ่งมื้อ (สองชิ้นติดกัน) กึ่งกลางอยู่ที่จุด 0,0 */
  function portion(food, p, s, snug) {
    const F = ART.fish, mid = ((ART.cutX[p * 2] + ART.cutX[p * 2 + 2]) / 2 - 0.5) * F.w;
    g.scale(s, s);
    for (const i of [1, 0]) { const n = p * 2 + i, im = img(`${food}-${n + 1}`); if (im) g.drawImage(im, -F.w / 2 - mid + (i - 0.5) * (snug ? -6 : 12), -F.cy, F.w, F.h); }
  }
  /** เส้นประแดง = เทได้ถึงตรงนี้ · เต็มแล้วเปลี่ยนเป็นเขียวมิ้นต์ */
  function drawLine(a) {
    if (kind !== 'pour' && !(a.land && a.fed)) return;
    const on1 = a.fed ? clamp(1 - (T - a.fedAt - 0.9) / 0.4, 0, 1) : 1; if (on1 <= 0) return;
    const y = opening(a) + LINE_Y * a.s, w = (ART.bowl.rim + (together ? -8 : 8)) * a.s;
    // ขีดประพอดีความยาวเส้นทุกเฟรม (ขีดเต็มทั้งสองปลาย) — เดิมปลายขวามีขีดเศษโผล่ ๆ หาย ๆ ตอนชามเลื่อนเข้าที่ (ผู้ใช้ 18 ธ.ค.)
    const m = Math.max(0.6, a.s), n = Math.max(1, Math.round((2 * w + 13 * m) / (28 * m))), f = (2 * w) / (n * 15 * m + (n - 1) * 13 * m);
    g.save(); g.globalAlpha = a.alpha * on1 * (a.fed ? 1 : 0.92); g.lineCap = 'round'; g.setLineDash([15 * m * f, 13 * m * f]);
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 9 * Math.max(0.62, a.s); g.beginPath(); g.moveTo(a.x - w, y); g.lineTo(a.x + w, y); g.stroke();
    g.strokeStyle = a.fed ? '#2FC9A6' : '#FF4D63'; g.lineWidth = 5 * Math.max(0.62, a.s); g.stroke(); g.restore();
  }

  const bagCache = new Map();
  function bagSprite(im, A, name) {
    const r = Math.max(0.5, Math.min(2, K.s * u * dpr)), key = name + '|' + r.toFixed(2); let e = bagCache.get(key); if (e) return e;
    if (bagCache.size > 8) bagCache.clear();
    e = document.createElement('canvas'); e.width = Math.ceil((A.w + 80) * r); e.height = Math.ceil((A.h + 80) * r); const q = e.getContext('2d'); q.imageSmoothingQuality = 'high'; q.shadowColor = 'rgba(120,50,130,.34)'; q.shadowBlur = 26 * u * dpr; q.shadowOffsetY = 12 * u * dpr; q.drawImage(im, 40 * r, 40 * r, A.w * r, A.h * r);
    bagCache.set(key, e); return e;
  }
  function drawBag() {
    if (!K.menu || K.in <= 0.001) return;
    const A = bagArt(), shut = img(`${K.menu.art}-shut`), open = img(`${K.menu.art}-open`), k = clamp(K.in, 0, 1), sc = K.s * (0.35 + 0.65 * Math.min(1, outBack(k, 1.4)));
    if (K.tilt < 0.6 && kind === 'pour') shadowEl(K.x, Math.min(SH - 190, table.y + table.s * 110), 120 * K.s, 20, 0.4 * (1 - K.tilt) * k);
    g.save(); g.globalAlpha = Math.min(1, k * 2.4); g.translate(K.x, K.y); g.rotate(K.r); g.scale(sc, sc);
    const im = K.rip ? open : shut; if (im) g.drawImage(bagSprite(im, A, K.menu.art + (K.rip ? 1 : 0)), -A.w / 2 - 40, -A.h / 2 - 40, A.w + 80, A.h + 80);
    if (K.rip > 0 && K.rip < 1 && shut) { g.globalAlpha = 1 - K.rip; g.drawImage(shut, -A.w / 2, -A.h / 2 - K.rip * 40, A.w, A.h); }
    g.restore();
  }
  /** อุ้งเท้าบอกให้แตะค้าง — จาง ๆ โผล่เมื่อยังไม่กด */
  function drawHint() {
    const pour = kind === 'pour' && K.menu && K.in > 0.99 && curA() && !locked, cut = kind === 'cut' && C.on > 0.95 && (C.ph === 'cut' || (C.ph === 'serve' && !together)), idle = pour ? K.idle : cut ? C.idle : 0;
    const k = clamp((idle - 0.55) / 0.35, 0, 1); api.hint = pour ? k : cut ? k : 0; api.hintKind = pour ? 'pour' : cut ? C.ph : ''; if (k <= 0) return;
    const A = bagArt(), H = ART.hint, ph = (T * (pour ? 0.5 : 0.9)) % 1, press = pour ? (ph < 0.2 ? ease(ph / 0.2) : ph < 0.8 ? 1 : 1 - ease((ph - 0.8) / 0.2)) : Math.sin(ph * Math.PI) ** 2;
    const x = pour ? K.x + A.w * 0.2 * K.s : C.ph === 'cut' ? C.tx + (lineX(hotLine() ?? 0) + 14) * C.s : C.tx + (C.por[0] ? -70 : 230) * C.s, y = pour ? K.y + A.h * 0.2 * K.s : C.ty + (C.ph === 'cut' ? 92 : 40) * C.s;
    api.hx = pour ? K.x : x; api.hy = pour ? K.y + A.h * 0.5 * K.s - 104 : y;
    g.save(); g.globalAlpha = 0.86 * k; g.translate(x, y);
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; for (const o of [0, 0.5]) { const r = (ph * 1 + o) % 1; g.globalAlpha = 0.6 * k * press * (1 - r); g.beginPath(); g.arc(0, 0, 44 + r * 34, 0, TAU); g.stroke(); }
    // กด = ย่อลงนิดแบบแตะจอ
    g.globalAlpha = 0.96 * k; const s = 0.46 - press * 0.06, im = img('hint'); g.rotate(-0.12); g.scale(s, s); if (im) { g.shadowColor = 'rgba(110,50,130,.35)'; g.shadowBlur = 14 * u * dpr; g.drawImage(im, -H.tx, -H.ty, H.w, H.h); }
    g.restore();
  }
  /** ปลาบนเขียง: ท่อนที่ยังติดกันวาดจากตัวเต็ม ท่อนที่หั่นแล้วเห็นหน้าตัด (หั่นรอยไหนก่อนก็ได้) */
  function fishPieces() {
    const F = ART.fish, whole = img(`${C.food}-0`), seg = [], X = (i) => -F.w / 2 + ART.cutX[i] * F.w; let a = 0;
    for (let i = 0; i < 4; i++) if (i === 3 || C.lines[i]) { seg.push([a, i]); a = i + 1; }
    for (const [p, q] of seg.reverse()) {
      const half = PIECE_OF[p]; if (!C.por[half] || (C.drag && C.drag.p === half)) continue;
      const end = img(`${C.food}-${q + 1}`), by = C.ph === 'serve' ? Math.sin(T * 4 + half * 1.6) * 2.5 : 0;
      g.save(); g.translate(C.off[p], by);
      if (p < q && whole) { g.save(); g.beginPath(); g.rect(p ? X(p) : -F.w, -200, (q < 3 ? X(q + 1) : F.w) - (p ? X(p) : -F.w), 400); g.clip(); g.drawImage(whole, -F.w / 2, -F.cy, F.w, F.h); g.restore(); }
      if (end && (p === q || q < 3)) { g.save(); if (p < q) { g.beginPath(); g.rect((X(q) + X(q + 1)) / 2, -200, F.w, 400); g.clip(); } g.drawImage(end, -F.w / 2, -F.cy, F.w, F.h); g.restore(); }
      g.restore();
    }
  }
  function drawBoard() {
    if (C.on < 0.02) return;
    const B = ART.board, F = ART.fish, k = C.on, jit = C.hit ? Math.sin(T * 90) * 3 * C.hit : 0, y = C.ty + (1 - k) * 520 + C.hit * 5, im = img('board');
    g.save(); g.globalAlpha = Math.min(1, k * 1.5);
    shadowEl(C.tx, y + 132 * C.s, 440 * C.s, 44 * C.s, 0.7);
    g.translate(C.tx + jit, y); g.scale(C.s, C.s);
    if (im) g.drawImage(im, -B.w / 2, -B.h / 2 - 6, B.w, B.h);
    if (['in', 'cut', 'split', 'serve'].includes(C.ph) && menu) {
      const d = C.ph === 'in' ? -(1 - Math.min(1, C.drop / 0.62) ** 2) * 560 : 0, bo = C.ph === 'in' && C.drop > 0.62 ? Math.sin(((C.drop - 0.62) / 0.38) * Math.PI) : 0, sq = C.hit * 0.05 + (C.ph === 'in' && C.drop > 0.62 ? (1 - bo) * 0.04 : 0);
      g.save(); g.translate(0, -14 + d - bo * 22); g.scale(1 + sq, 1 - sq * 1.6);
      shadowBlob(0, 74 - d * 0.2, 250, 16, d < -60 ? 0.2 : 0.5);
      fishPieces();
      if (C.ph === 'cut') { const h = hotLine(); for (let i = 0; i < 3; i++) { if (C.lines[i]) continue; const x = lineX(i), hot = i === h; g.save(); g.globalAlpha *= (hot ? 0.75 + Math.sin(T * 7) * 0.25 : 0.5) * clamp(C.kin, 0, 1); g.setLineDash([12, 10]); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, -100); g.lineTo(x, 100); g.stroke(); g.strokeStyle = '#FF4D63'; g.lineWidth = 5; g.stroke(); g.restore(); } }
      if (C.ph === 'serve') for (const p of [0, 1]) if (C.por[p] && C.drag?.p !== p) tagText((p ? 150 : -150), 118, '1 มื้อ');
      g.restore();
    }
    // มีด: ตอนรอลอยมุมเฉียงเหนือแนวหั่น (มุมเดียวกับภาพแบบ) · ตอนหั่นพลิกคมลงตรงรอยประแล้วยกกลับ
    if (C.kin > 0.01) {
      const kn = img('knife'), N1 = ART.knife, up = 1 - C.knife, bob = C.busy ? 0 : Math.sin(T * 3.2) * 6, kn1 = clamp(C.kin, 0, 1), away = 1 - kn1, ks = 0.78 * (0.88 + 0.12 * kn1);
      g.save(); g.globalAlpha *= ease(Math.min(1, kn1 * 1.25)); g.translate(C.kx + up * 34 + away * 170, C.ky * up - 10 - up * (58 + bob) - away * 96 - Math.sin(kn1 * Math.PI) * 14); g.rotate(-0.34 * away + lerp(0.98, 0.06 + (C.busy ? 0 : Math.sin(T * 1.6) * 0.03), ease(up)));
      g.shadowColor = 'rgba(90,50,130,.34)'; g.shadowBlur = 14 * u * dpr; g.shadowOffsetY = (4 + up * 16) * u * dpr; if (kn) g.drawImage(kn, -N1.ex * ks, -N1.ey * ks, N1.w * ks, N1.h * ks); g.restore();
    }
    g.restore();
    if (C.drag) { const d = C.drag; g.save(); g.shadowColor = 'rgba(90,40,120,.4)'; g.shadowBlur = 16 * u * dpr; g.shadowOffsetY = 12 * u * dpr; g.translate(d.x, d.y); g.rotate(d.r || 0); portion(C.food, d.p, C.s * 1.04); g.restore(); }
    for (const f of C.fly) { g.save(); g.translate(f.x, f.y); g.rotate(f.r); portion(f.food, f.p, f.s); g.restore(); }
  }
  const shadowBlob = (x, y, rx, ry, a) => { g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(120,60,20,.4)'; g.filter = 'none'; const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(120,60,20,.7)'); q.addColorStop(1, 'rgba(120,60,20,0)'); g.translate(x, y); g.scale(rx, ry); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
  function tagText(x, y, txt) {
    g.save(); g.font = '700 30px Mali, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 36;
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(x - w / 2, y - 23, w, 46, 23); g.fill(); g.fillStyle = INK; g.fillText(txt, x, y + 2); g.restore();
  }
  function drawBits() {
    for (const b of bits) {
      if (b.t < 0) continue; const k = b.t / b.life, al = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      g.save(); g.globalAlpha = al; g.translate(b.x + (b.ty === 'heart' ? Math.sin(b.w + b.t * 5) * 10 : 0), b.y);
      if (b.ty === 'crumb') kib(g, b.img, 0, 0, b.r, b.s); else if (b.ty === 'heart') { const s = b.s * outBack(Math.min(1, b.t / 0.25)); g.fillStyle = b.c; heartPath(g, s); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-s * 0.42, -s * 0.3, s * 0.2, s * 0.14, -0.6, 0, TAU); g.fill(); } else { g.rotate(b.t * 4); g.fillStyle = b.c; if (b.ty === 'star') { starPath(g, b.s); g.fill(); } else { g.beginPath(); g.arc(0, 0, b.s * 0.45, 0, TAU); g.fill(); } }
      g.restore();
    }
    g.textAlign = 'center';
    for (const f of floats) { const k = f.t / 1.5, c = f.a.cat; g.save(); g.globalAlpha = k < 0.72 ? 1 : 1 - (k - 0.72) / 0.28; const s = outBack(Math.min(1, f.t / 0.24)); g.translate(c.x, c.y - CAT_H * c.s - 8 - k * 46); g.scale(s, s); g.font = '700 36px Mali, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#9246BC'; g.strokeText(f.txt, 0, 0); g.fillStyle = '#FFF3D6'; g.fillText(f.txt, 0, 0); g.restore(); }
  }
  function draw() {
    tickSprites();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    if (!live || !img('table')) return;
    unit(); g.imageSmoothingQuality = 'high';
    const back = actors.slice().sort((a, b) => a.s - b.s);
    drawShade();
    for (const a of back) drawCat(a);
    drawTable();
    for (const a of back) drawBowl(a);
    drawBoard();
    if (page === 2 && !ending) drawBag();
    drawDrops();
    drawBits();
    if (page === 2 && !ending) drawHint(); else api.hint = 0;
  }

  // ═══════════════ นิ้ว / เมาส์ ═══════════════
  const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / u, (e.clientY - r.top) / u]; };
  let ptr = null;
  const inBowl = (a, x, y) => Math.abs(x - a.x) < (ART.bowl.rim + 14) * a.s && y < a.y + 16 && y > a.y - 330 * a.s;
  const inCat = (a, x, y) => Math.abs(x - a.cat.x) < 120 * a.cat.s * 1.4 && y < a.cat.y && y > a.cat.y - CAT_H * a.cat.s - 10;
  cv.addEventListener('pointerdown', (e) => {
    if (ending || (e.button && e.button !== 0)) return;
    const [x, y] = at(e);
    if (page === 1) { const a = actors.find((q) => inBowl(q, x, y)) || actors.find((q) => inCat(q, x, y)); if (a) on.tap(a); return; }
    const grab = () => { e.preventDefault(); ptr = e.pointerId; sx0 = x; sy0 = y; moved = false; try { cv.setPointerCapture(ptr); } catch { /* นิ้วหลุดไปแล้ว */ } };
    if (ptr != null) { if (!e.isPrimary) return; ptr = null; C.drag = C.hand = C.over = null; K.f = null; }   // นิ้วที่สองไม่แย่งของที่จับอยู่ · นิ้วหลักกดใหม่ทั้งที่ยังจำนิ้วเก่า = สัญญาณปล่อยหาย เริ่มใหม่
    if (kind === 'pour') {
      const a = curA(), A = bagArt(), B = bagPose(), near = (q) => Math.abs(x - q.x) < A.w * 0.6 * K.s + 20 && Math.abs(y - q.y) < A.h * 0.58 * K.s + 20;
      const onBag = near(K) || near(B),   // ถุงกำลังลอยมาก็กดรอได้เลย
        col = a && Math.abs(x - a.x) < 210 && y > B.y - 240 && y < a.y + 10;
      if (!onBag && !col) return;
      grab(); K.hold = true; K.warned = false; K.f = { x, y, ox: B.x - x, oy: B.y - y };
    } else if (kind === 'cut' && boardHit(x, y) && C.ph === 'cut') { grab(); C.hand = local(x, y); } else if (kind === 'cut' && boardHit(x, y) && C.ph === 'serve' && !together && !C.drag) {
      const q = x < C.tx ? 0 : 1, p = C.por[q] ? q : 1 - q; if (!C.por[p]) return;
      grab(); C.drag = { p, x: trayX(p), y: trayY(), r: 0 }; sfx('tick');
    } else if (kind === 'cut' && C.ph === 'serve') { const a = queue.find((q) => !q.fed && inBowl(q, x, y)); if (a) serve(C.por[0] ? 0 : 1, a); }
  });
  let sx0 = 0, sy0 = 0, moved = false;
  const local = (x, y) => ({ x: (x - C.tx) / C.s, y: (y - C.ty) / C.s });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ptr) return;
    const [x, y] = at(e); if (Math.hypot(x - sx0, y - sy0) > 16) moved = true;
    if (kind === 'pour' && K.f) { K.f.x = x; K.f.y = y; } else if (C.hand) C.hand = local(x, y); else if (C.drag) {
      const d = C.drag, nx = trayX(d.p) + x - sx0; d.r = clamp((nx - d.x) * 0.01, -0.22, 0.22); d.x = nx; d.y = trayY() + y - sy0;
      const o = queue.find((a) => !a.fed && !a.taking && Math.abs(d.x - a.x) < (ART.bowl.rim + 50) * a.s && d.y < a.y + 10 && d.y > a.y - 430 * a.s) || null;
      if (o !== C.over) { C.over = o; if (o) { o.vwob = 1.6; o.perk = T; sfx('tick'); } }
    }
  });
  const up = async (e) => {
    if (e.pointerId !== ptr) return;
    const ok = e.type === 'pointerup', h = C.hand, d = C.drag, o = C.over; ptr = null; K.hold = false; K.f = null; C.hand = null; C.over = null;
    if (h && C.ph === 'cut') {   // แตะ = หั่นรอยที่ใกล้นิ้วสุด · ลากไปวางบนรอย = หั่นรอยนั้น · ลากไปปล่อยที่อื่น = วางมีดไว้ตรงนั้น
      const j = nextLine(h.x);
      if (ok && (!moved || Math.abs(lineX(j) - h.x) < 62)) tapBoard(C.tx + h.x * C.s); else C.park = h;
    } else if (d && C.ph === 'serve') {
      if (ok && o) { C.drag = null; serve(d.p, o, d); } else if (ok && !moved) { C.drag = null; serve(d.p, freeA()); } else { const x = d.x, y = d.y; await tween(0.24, (k) => { d.x = lerp(x, trayX(d.p), ease(k)); d.y = lerp(y, trayY(), ease(k)); d.r *= 0.8; }); if (C.drag === d) C.drag = null; }
    } else C.drag = null;
  };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, up);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());   // แตะค้างบนมือถือ/แท็บเล็ต = เท ไม่ใช่เมนูของเบราว์เซอร์

  const reset = (a) => Object.assign(a, { land: 0, pops: [], done: [], fed: null, bed: 0, got: null, taking: false, eager: false, food: null });
  const api = {
    hint: 0, hintKind: '', hx: 0, hy: 0, N,
    get u() { return u; }, get SW() { return SW; }, get SH() { return SH; }, get pan() { return view.pan; }, get actors() { return actors; }, get queue() { return queue; }, get T() { return T; },
    get cur() { return curA(); }, get started() { return K.emit > 0 || (kind === 'cut' && (C.busy || C.ph === 'split' || (C.ph === 'cut' && C.cuts > 0))); }, get busy() { return locked || (queue.length > 0 && !curA()) || drops.length > 0 || C.fly.length > 0; }, get modeLock() { return api.started || (kind === 'cut' && C.ph === 'serve' && !C.old && !queue.every((a) => a.fed)); }, get flowing() { return K.flow; }, get gram() { return gramNow(); },
    get bag() { return { x: K.x, y: K.y, tilt: K.tilt }; }, get cutPhase() { return C.ph; }, get state() { return { K, C, table, page, kind, together, ending, locked }; },
    resize(W, H, d, a0) { u = Math.min(H / 1031, W / 1760); SW = W / u; SH = H / u; dpr = d; A0 = a0 / u; cv.width = Math.round(W * d); cv.height = Math.round(H * d); layout(); first = true; K.home = null; K.cx = null; },
    setCats(list) {
      actors = list.map((c) => { const a = { ...c, x: 0, y: 0, s: 1, alpha: 1, glow: 0, bump: 0, wob: 0, sel: false, q: null, happy: -9, cat: { x: 0, y: 0, s: 0.6, hop: -9 } }; reset(a); if (c.dish) { if (c.dish === 'kibble') a.land = N; else { a.bed = 1; a.got = 0; a.food = c.dish; } } return a; });
      queue = []; first = true;
    },
    select(a, on1) { a.sel = on1; a.vwob = on1 ? 2.4 : -1.4; a.vbump = on1 ? 3 : 1.4; if (on1) { a.meow = T; a.cat.hop = T - 0.45; } },
    shake(a) { a.vwob = 2; tween(0.12).then(() => { a.vwob = -2; }); },
    /** หน้า 2: ids = ชามที่เลือก → คิวจากขวาไปซ้าย */
    feed(list) { seq++; page = 2; ending = false; locked = false; queue = list.slice().reverse(); queue.forEach((a, i) => { a.q = i; if (!a.fed) reset(a); }); layout(); },
    back() { seq++; page = 1; ending = false; together = false; tw.length = 0; bits = []; floats = []; kind = null; menu = null; K.hold = false; K.emit = 0; drops = []; locked = false; C.ph = 'off'; C.busy = false; C.fly = []; C.hand = C.park = C.drag = C.over = null; K.f = null; K.home = null; ptr = null; K.next = undefined; if (K.menu) K.menu = null; for (const a of actors) { if (!a.fed && !a.dish) reset(a); a.q = null; a.sel = false; } queue = []; layout(); },
    setTogether(v) { together = v; K.warned = false; K.home = null; layout(); if (v && kind === 'cut' && C.ph === 'serve') { C.drag = C.over = null; autoServe(); } },
    /** เลือกเมนู · from = จุดที่การ์ดอยู่ (หน่วยฉาก) ของจะลอยออกมาจากตรงนั้น */
    async setFood(m, from) {
      const same = m && menu && m.id === menu.id; if (same) return;
      seq++; const my = seq; menu = m; locked = false; C.busy = false; C.fly = []; C.hand = C.park = C.drag = C.over = null; C.knife = 0; if (m?.kind !== 'pour') { K.f = null; K.hold = false; } queue.forEach((a) => { a.taking = false; if (!a.fed && !a.land) reset(a); });
      kind = m ? m.kind : null; K.idle = 0; C.idle = 0; K.emit = 0;
      swapBag(m?.kind === 'pour' ? m : null, from); C.ph = 'off'; layout();
      if (m?.kind === 'cut') { await tween(0.42); if (my !== seq) return; await putFish(on.half(m) > 0); if (my === seq && together && C.ph === 'serve') autoServe(); }
    },
    /** แกะกล่องใหม่ (กล่องเดิมหมด) */
    newBox() { if (K.menu) { const m = K.menu; swapBag(m, null); } },
    hold(v) { if (kind === 'pour') { K.hold = v; if (v) K.warned = false; } else if (v && kind === 'cut') tapBoard(null); },
    cheer, float, burst, layout,
    /** แสงของห้องตอนเปิดหน้า (care-light.js) */
    setLight(L) { if (light?.key === L.key) return; light = L; SHADE = [1, 0.62, 0.2, 0].map((v) => `rgba(${L.shade},${v})`); CLOTH = [0.75, 0.34, 0].map((v) => `rgba(${L.cloth},${v})`); bagCache.clear(); },
    /** false = ภาพยังย้อมแสงไม่ครบ อย่าเพิ่งวาด (ไม่งั้นทำทุกชิ้นในเฟรมเดียวแล้วสะดุด) */
    show(v) { live = v; },
    finale() { ending = true; seq++; const my = seq; layout(); actors.forEach((a) => { if (a.q == null) a.alpha = 0; }); queue.slice().reverse().forEach((a, i) => tween(0.55 + i * 0.16).then(() => { if (my === seq) { cheer(a); burst(a.x, opening(a) - 60 * a.s, 10); } })); return tween(2.1 + queue.length * 0.16); },
    step, draw,
    warm() { for (const a of actors) pileOf(a); kibbleSheet(); },
  };
  return api;
}
