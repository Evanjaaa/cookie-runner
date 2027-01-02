// src/throne-team.js
// ─────────────────────────────────────────────────────────────
// ลูกสมุนช่วยราชากล้วยรุมน้องแมว (ด่าน 5 · ผู้ใช้ 30 ธ.ค. 2026 "มีแต่ลูกสมุนมาช่วย") — เฉพาะโหมดผจญภัยรายสัปดาห์
//   vine   โหนเถาจากขวาบนกวาดระดับหัว = หมอบ · ตอนบอสโกรธโหนกลับมาอีกเที่ยว
//   crate  วิ่งผลักลังเข้ามา ลังกลิ้งเรียดพื้น = กระโดดข้าม · คนผลักยืนอยู่ข้างหลัง เหยียบหัวได้ = ความหวัง +1
//   cling  วิ่งตามมาเกาะขา = ท่าเดิมใน banana-fight.js
//   thief / ball / tower = แก๊งตัวอ้วนที่มาเสริมตั้งแต่เฟส 3 (กติกาอยู่ที่ throne-gang.js)
//   mage / flyer / guard = ลูกสมุนป่วนตัวเดียวกับด่าน 2 3 4 ลงมาช่วยทีละตัว (throne-mini.js · ตัวเลขปรับที่ตาราง MINI ในไฟล์นั้น)
//   'crate+vine' = รุมต่อเนื่อง: ท่าหลังเริ่มทันทีที่ท่าแรกพ้นตัวน้อง (เฟส 5)
// มาทีละแบบ ไม่ซ้อนกับท่าบอส (บอสยืนสั่งการจนกว่าจะจบ) · เสียบเข้า createBananaFight ผ่านช่อง helpers — หน้าแล็บบอสไม่ใช้ช่องนี้จึงเหมือนเดิม
// ─────────────────────────────────────────────────────────────
import { GROUND_Y as G, PHYSICS, SPEED } from './config.js';
import { CRATE, drawAhead, drawBanana, drawCrate, drawNightLane, drawVineMinion, tumble } from './render/throne-team.js';
import { gangKinds } from './throne-gang.js';
import { faceFor, MINI_HINTS, MINI_IDS, miniKinds } from './throne-mini.js';

/** ลำดับท่าห้าเฟส (ผู้ใช้ 30 ธ.ค. "เปลี่ยนจาก 3 เฟสเป็น 5 เฟส"): 1 บอสสู้เอง ลูกสมุนเชียร์ · 2 ลูกสมุนเดิมลงมาช่วย · 3 แก๊งตัวอ้วนมาป่วน · 4 บอสโกรธ ทุกแก๊งสลับกันมา · 5 รุมต่อเนื่องสองท่า
 *  ลูกสมุนป่วนประจำด่านเป็นตัวเด่นของเฟส (ผู้ใช้ 2 ม.ค. 2027): 2 เจ้าปลีกล้วย · 3 เจ้ากล้วยจอมบิน · 4 เจ้ากล้วยยาม · 5 ทั้งสามตัวมาพร้อมเพื่อน */
export const THRONE_PLAN = [
  ['throw', 'grabLow', 'plant', 'grabHigh', 'laser'],
  ['crate', 'mage', 'vine', 'throw', 'grabAbove', 'cling', 'laser', 'mage', 'crate', 'plant', 'vine', 'grabLow:pull', 'throw', 'grabHigh'],
  ['thief', 'flyer', 'ball', 'tower', 'throw', 'grabHigh', 'laser', 'flyer', 'thief', 'plant', 'ball', 'tower', 'grabAbove', 'cling', 'throw', 'grabLow:pull'],
  ['vine', 'guard', 'laser', 'thief', 'crate', 'mage', 'ball', 'grabHigh', 'tower', 'flyer', 'throw', 'cling', 'guard', 'vine', 'plant', 'thief', 'grabAbove', 'crate', 'laser', 'ball', 'grabLow:pull'],
  ['crate+vine', 'mage+ball', 'laser', 'guard+vine', 'tower+ball', 'flyer+crate', 'thief', 'vine+crate', 'throw', 'ball+vine', 'mage+ball', 'grabAbove', 'crate+tower', 'plant', 'guard+vine', 'cling', 'thief', 'laser', 'grabLow:pull'],
];
export const PHASES = THRONE_PLAN.length;
/** บอสต้องออกท่าอย่างน้อยเท่านี้ก่อนเวียนหัวครั้งแรกของแต่ละเฟส — พกดาวมาเยอะก็ยังได้เจอของเด็ดทุกเฟส ดาวที่เหลือไม่หาย */
export const MIN_MOVES = [3, 4, 4, 4, 4];
/** บอสเริ่มโกรธ (เร็วขึ้น เตือนสั้นลง) หลังโดนกี่ครั้ง */
export const RAGE_AT = 3;
/** ป้ายตอนขึ้นเฟสใหม่ */
export const PHASE_NOTES = ['', 'เฟส 2 · ลูกสมุนลงมาช่วยแล้ว!', 'เฟส 3 · แก๊งจอมป่วนมาเสริมทัพ!', 'เฟส 4 · บอสโกรธแล้ว! เร็วขึ้นอีก', 'เฟสสุดท้าย! รุมทีละสองท่า', 'คำสาปแตกแล้ว!'];
const HINTS = {
  vine: 'ลูกสมุนโหนเถามา: หมอบหลบ!', crate: 'ลูกสมุนผลักลัง: กระโดดข้าม แล้วเหยียบหัวมันเลย!',
  thief: 'แก๊งจอมป่วนมาฉกดาว! โดดข้ามเปลือกกล้วย แล้วไล่เอาคืน', ball: 'ลูกบอลจอมป่วน: เส้นฟ้า = กระโดด · เส้นชมพู = หมอบ', tower: 'หอคอยลูกสมุน: กระโดดสองชั้น เหยียบตัวบนได้เลย!',
  'crate+vine': 'รุมสองท่า: กระโดดข้ามลัง แล้วรีบหมอบ!', 'vine+crate': 'รุมสองท่า: หมอบก่อน แล้วกระโดดข้ามลัง!', 'tower+ball': 'รุมสองท่า: กระโดดสองชั้น แล้วข้ามลูกบอล!', 'ball+vine': 'รุมสองท่า: กระโดดข้ามลูกบอล แล้วรีบหมอบ!', 'crate+tower': 'รุมสองท่า: กระโดดข้ามลัง แล้วกระโดดสองชั้น!',
  ...MINI_HINTS,
};

const RUN = SPEED.run, RIGHT = 1010, LEFT = -70;
const VINE = { long: 900, from: 1.08, hold: 0.47, come: 34, aim: 52, quarter: 42 };       // มุมเป็นเรเดียน เวลาเป็นเฟรม · quarter = จากปล่อยตัวถึงจุดต่ำสุด
const PUSH = { warn: 30, speed: 8.2, stop: 660, roll: 10.4, gap: 760 };                   // gap = ระยะระหว่างลังสองใบตอนบอสโกรธ (ลงพื้นแล้วตั้งตัวทัน)
const CHAIN = { ball: 'l', vine: 28 };          // ตอนรุมต่อเนื่อง: ลูกบอลกลิ้งลูกเดียว · เถาวัลย์เล็งแค่ 28 เฟรม
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);

export function createThroneTeam({ CAT_H, scale, PX, play, fx, burst, dust, note, shake, hurt, hope, circHit, send = () => () => {}, particles, lives }) {
  const tall = scale * 100, HEAD = 1.25 * CAT_H, DUCK = 0.98 * CAT_H, low = G - CAT_H * 1.06;      // ความสูงน้องตามภาพจริง ยืน/หมอบ · low = เท้าลูกสมุนตอนต่ำสุด
  let live = [], queue = [], backs = [];          // live = ท่าที่ยังอยู่ในฉาก · queue = ท่าที่รอคิว (รุมต่อเนื่อง)
  const drawSwing = (ctx, m, S) => { const p = vineAt(m.a); drawVineMinion(ctx, p.x, p.y, m.a, m.v, scale, S.f, m.hit, p.x < PX - 12 ? 1 : -1); };
  /** เหยียบหัวลูกสมุน: น้องกำลังตกลงมาบนตัวมัน → เด้งขึ้น ได้ดาว 1 ดวง (ทุกท่าใช้กติกาเดียวกัน) */
  function stomp(S, x, high, reach = 36, least = 14) {
    const P = S.P; if (!(P.vy > 0 && !P.onGround && Math.abs(x - PX - (S.gx || 0)) < reach && P.y > G - high - 8 && P.y < G - least)) return false;
    P.vy = PHYSICS.jumpV * 0.8; P.jumps = 1; P.pendingJump = P.heldAir = false; hope(); play('mobStomp'); fx('star', x, G - high); burst(x + S.cam, G - 20, 10, 'letter', 4); return true;
  }
  const vineAt = (a) => ({ x: PX + 6 + VINE.long * Math.sin(a), y: low - tall + 5 - VINE.long + VINE.long * Math.cos(a) });

  const makeVine = (rage, aim = rage ? 40 : VINE.aim) => ({ id: 'vine', f: 0, a: VINE.from, v: 0, swings: rage ? 2 : 1, aim, hit: 0 });
  function stepVine(m, S) {
    const was = m.a; m.f++;
    const t = m.f - VINE.come - m.aim, T = VINE.quarter * 2;
    if (t < 0) { const k = clamp(m.f / VINE.come, 0, 1), wind = ease(clamp((m.f - VINE.come - m.aim + 16) / 16, 0, 1)); m.a = VINE.from + (VINE.hold - VINE.from) * (1 - (1 - k) ** 2.4) + 0.012 * Math.sin(m.f * 0.13) * k + wind * 0.035; }
    else {
      if (t === 1) play('mobDash');
      const n = t / T, top = VINE.hold + 0.035; m.a = n <= m.swings ? top * Math.cos(n * Math.PI) : m.a + (m.swings % 2 ? -1 : 1) * 0.012 * (1 + (n - m.swings) * 3);
      if (m.swings > 1 && t === Math.round(T * 0.8)) play('mobAlert');
      const p = vineAt(m.a), P = S.P, top2 = P.y - (P.sliding ? DUCK : HEAD), foot = p.y + (tall - 5) * Math.cos(m.a);
      if (Math.abs(p.x - PX - (S.gx || 0)) < 32 && foot > top2 && p.y < P.y - 6 && S.inv <= 0) { hurt(); fx('hit', PX + 10, top2 + 12); m.hit = 1; play('bananaChuckle'); }
    }
    m.v = m.a - was; const p = vineAt(m.a);
    return t > T * m.swings && (p.x < LEFT || p.x > RIGHT);
  }

  const makeCrate = (rage) => ({ id: 'crate', f: 0, set: Array.from({ length: rage ? 2 : 1 }, (_, i) => ({ x: RIGHT + i * (PUSH.gap * (PUSH.speed / PUSH.roll)), ph: 'wait', f: 0, roll: 0, box: RIGHT, alt: 0 })) });
  function stepCrate(m, S, B, b) {
    const P = S.P, cat = PX + (S.gx || 0); m.f++;
    for (const q of m.set) {
      q.f++;
      if (q.ph === 'wait') { if (m.f < PUSH.warn) continue; q.x -= PUSH.speed; q.box = q.x - 44; if (q.x < RIGHT - 4) { q.ph = 'push'; q.f = 0; play('mobScurry'); } continue; }
      if (q.ph === 'push') { q.x -= PUSH.speed; q.box = q.x - 44; if (q.f % 7 === 1) dust(q.box + 26 + S.cam, G, 1); if (q.x <= PUSH.stop) { q.ph = 'stand'; q.f = 0; q.rolling = true; q.v = PUSH.speed; play('cratePush'); shake(3); } continue; }
      if (q.rolling) {
        q.v += (PUSH.roll - q.v) * 0.16; q.box -= q.v; const was = Math.floor(q.roll / CRATE); q.roll += q.v; if (Math.floor(q.roll / CRATE) > was && q.box < 900) { dust(q.box + S.cam, G, 2); play('crateRoll'); }
        if (!q.hit && S.inv <= 0 && circHit(b, q.box, G - tumble(q.roll).h, CRATE * 0.44)) { q.hit = true; q.rolling = false; q.broken = 1; hurt(); fx('hit', q.box, G - 26); burst(q.box + S.cam, G - 26, 16, 'crumb', 6); play('crateBreak'); }
        if (q.box < LEFT) q.rolling = false;
      }
      if (q.ph === 'stand') {      // ผลักสุดแรงแล้วยืนหัวเราะ (อยู่กับพื้น จึงเลื่อนเข้าหาน้อง)
        q.x -= RUN; const d = q.x - cat;
        if (stomp(S, q.x, tall)) {
          q.ph = 'flat'; q.f = 0; note('เหยียบลูกสมุนได้! ความหวัง +1', 90);
        } else if (d < 92 && P.onGround) { q.ph = 'leap'; q.f = 0; play('mobJump'); }      // น้องวิ่งมาถึงตัว = ตกใจโดดข้ามหัวหนีไป (ไม่เจ็บ)
        else if (d < -60) q.ph = 'leave';
      } else if (q.ph === 'leap') { const u = q.f / 46; q.x -= 4.6; q.alt = Math.max(0, Math.sin(Math.min(1, u) * Math.PI) * (HEAD + 44)); if (u >= 1) q.ph = 'leave'; }
      else if (q.ph === 'flat') q.x -= RUN;
      else if (q.ph === 'leave') { q.alt = 0; q.x -= RUN + 1.5; }
    }
    return m.set.every((q) => !q.rolling && q.x < LEFT);
  }

  const drawPusher = (ctx, q, tt) => {
    if (q.ph === 'wait') return; const T = q.f / 60;
    if (q.box > LEFT && !q.broken) drawCrate(ctx, q.box, G, q.roll); if (q.x < LEFT) return;
    if (q.ph === 'push') { ctx.save(); ctx.translate(q.x, G); ctx.rotate(-0.16); drawBanana(ctx, 0, 0, scale, { state: 'walk', st: T * 2.1, t: tt, facing: -1 }); ctx.restore(); }
    else if (q.ph === 'stand') { const k = Math.exp(-q.f / 7); ctx.save(); ctx.translate(q.x, G); ctx.rotate(-0.3 * k); drawBanana(ctx, 0, 0, scale, { state: 'taunt', st: T, t: tt, facing: -1 }); ctx.restore(); }
    else if (q.ph === 'leap') drawBanana(ctx, q.x, G, scale, { state: 'hop', st: 0.33 + Math.min(1, q.f / 46) * 0.6, t: tt, facing: -1, alt: q.alt / scale });
    else if (q.ph === 'flat') drawBanana(ctx, q.x, G, scale, { state: 'stomp', st: Math.min(1.4, T), t: tt, facing: -1 });
    else drawBanana(ctx, q.x, G, scale, { state: 'walk', st: T * 2, t: tt, facing: -1 });
  };

  const KINDS = {
    vine: {
      make: makeVine, step: stepVine, past: (m) => m.f - VINE.come - m.aim > VINE.quarter * 2 * (m.swings - 0.32),
      back(ctx, m, S, tt) {
        const t = m.f - VINE.come - m.aim, T = VINE.quarter * 2, y = low - 12; if (t < 0) { const k = clamp((m.f - VINE.come * 0.5) / 40, 0, 1); if (k > 0) drawNightLane(ctx, 600, -20, y, k, tt, 'mid'); }
        else if (m.swings > 1 && t > T * 0.55 && t < T * 1.4) drawNightLane(ctx, -20, 600, y, clamp((t - T * 0.55) / 22, 0, 1), -tt, 'mid');
      },
      front: drawSwing, roof: drawSwing,
    },
    crate: {
      make: makeCrate, step: stepCrate, past: (m, S) => m.set.every((q) => !q.rolling && q.ph !== 'wait' && q.ph !== 'push' || q.box < PX - 60),
      back(ctx, m, S, tt) {
        for (const q of m.set) drawPusher(ctx, q, tt); const first = m.set[0], next = m.set.find((q) => q.ph === 'wait' || q.ph === 'push');
        if (next) { const k = next === first ? clamp(m.f / 40, 0, 1) : clamp(1 - (next.x - PUSH.stop) / 420, 0, 1); if (k > 0) drawNightLane(ctx, Math.min(640, next.box - 40), -20, G - 20, k, tt, 'low'); }
      },
      front(ctx, m, S) { if (m.f < PUSH.warn + 6) drawAhead(ctx, 926, G - 46, m.f / (PUSH.warn + 6), S.f / 60); },
    },
    ...gangKinds({ PX, HEAD, DUCK, low, play, fx, burst, dust, note, shake, hurt, circHit, stomp }),
    ...miniKinds({ PX, play, fx, shake, hurt, particles, lives }),
  };
  const GANG = ['thief', 'ball', 'tower'];
  function begin(id, rage, chained) {
    if (KINDS[id].ready?.() === false) id = 'crate';          // ภาพตัวป่วนยังมาไม่ถึง (เข้าด่าน 5 ตรง ๆ เน็ตช้า) = ลูกสมุนผลักลังมาแทน
    if (!MINI_IDS.includes(id)) backs.push(send(GANG.includes(id))); play('bananaCall'); live.push(KINDS[id].make(rage && !chained, chained ? CHAIN[id] ?? KINDS[id].chained : undefined));
  }
  const unit = () => live.find((m) => m.unit)?.unit;
  const clear = () => { live = []; queue = []; for (const f of backs) f(); backs = []; };

  return {
    plan: THRONE_PLAN, hints: HINTS, has: (id) => id.split('+').every((k) => k in KINDS), get act() { return live.at(-1) || null; }, get acts() { return live; },
    /** ตัวป่วนที่กำลังออกอยู่ (throne-mini.js) · bossX = บอสถอยไปยืนตรงไหน · slowK = โลกช้าลงเพราะมีตัวเกาะหัวน้อง · drift = เดินตามเวลาจริงระหว่างนั้น · lean/face = น้องเอนตัว/ทำหน้า */
    get unit() { return unit(); }, get bossX() { const m = live.find((v) => KINDS[v.id].boss && !KINDS[v.id].past(v)); return m && KINDS[m.id].boss; }, get slowK() { return unit()?.slowK ?? 1; }, get face() { return faceFor(unit()); },
    drift(dt) { for (const m of live) KINDS[m.id].drift?.(m, dt); }, lean(c) { unit()?.lean?.(c); },
    start(id, rage) { clear(); const [first, ...rest] = id.split('+'); queue = rest; begin(first, rage, rest.length > 0); },
    /** หนึ่งเฟรมของท่า · คืน true เมื่อจบ (บอสกลับมายืนพัก) */
    step(S, B, b) {
      live = live.filter((m) => !KINDS[m.id].step(m, S, B, b));
      if (queue.length && live.every((m) => KINDS[m.id].past(m, S))) begin(queue.shift(), B.rage, true);
      if (live.length || queue.length) return false; clear(); return true;
    },
    clear,
    /** ชั้นหลังน้อง: เส้นเตือน (ชมพู = หมอบ · ฟ้า = กระโดด) ลังกับคนผลัก */
    drawBack(ctx, S) { for (const m of live) KINDS[m.id].back?.(ctx, m, S, S.f / 60); },
    /** ชั้นหน้าน้อง: ลูกสมุนโหนเถา ป้ายเตือนขอบขวา */
    drawFront(ctx, S) { for (const m of live) KINDS[m.id].front?.(ctx, m, S); },
    /** iPad: เถาส่วนที่อยู่เหนือขอบบน (คนเรียกตัดขอบให้แล้ว) */
    drawRoof(ctx, S) { for (const m of live) KINDS[m.id].roof?.(ctx, m, S); },
  };
}
