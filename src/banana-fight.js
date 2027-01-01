import { VIEW, GROUND_Y, PLAYER_X, BODY, SPEED } from './config.js';
import { drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';
import { drawStumpLane } from './render/bosses/stump.js';
import { drawBananaBoss, BANANA_BOSS, BANANA_BOSS_ACT, BANANA_BOSS_PT, drawBananaThrown, drawBananaStump, bananaStumpHit, STUMP_TOTAL } from './render/bosses/banana.js';
import { drawBanana, BANANA } from './render/minions/banana.js';
import { drawCat2 } from './render/cat2.js';
import { GRAB_CAT_POSE, MINION_POSE, drawSlot, drawHandShadow, drawPeel, drawMashMeter, drawBananaQuake, drawBehindWarn } from './render/bosses/banana-grab.js';

const { W } = VIEW, G = GROUND_Y;
const PX = PLAYER_X + BODY.standW / 2, BOSS_X = 760, STAR_R = 13, TAU = Math.PI * 2;
const LANE_Y = { low: G - 16, mid: G - 36 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease01 = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const MASH_PH = ['lift', 'mash', 'pull'];
export const HOLD_PH = ['lift', 'mash', 'pull', 'laugh', 'shake'];
export const PEEL_ROLL = 30;

/** ฉากต่อสู้เดียวกันสำหรับเกมและแล็บ แล็บส่งสถานะปัจจุบันเข้ามาเมื่อย้อนเฟรม */
export function createBananaFight({
  cfg, CAT_H, CAT_S, getSkin, jumpTop, JUMP_APEX, JUMP_REACH_EASY,
  box, overlap, circHit, game, play, fx, burst, dust, note, mark, shake, hurt,
  stepFx, jumpFx, breakCombo, toIdle, stepBossStars, hopeStart, showCard,
  addHope = (B, state) => { B.hope++; state.starsTotal++; },
  canClash = (B) => B.hope >= cfg.need, renderedHand = true, helpers = null, drawLane = drawStumpLane, rageAt = 2,
}) {
  let S, ctx, BAN_S;
  const MIN_S = (CAT_H * BANANA.ratio) / BANANA.H;
  // ลูกสมุนช่วยรุมแบบเพิ่ม (โหมดผจญภัยรายสัปดาห์ส่ง createThroneTeam เข้ามา · แล็บไม่ส่ง = ท่าเดิมทั้งหมด)
  const team = helpers?.({ CAT_H, scale: MIN_S, PX, play, fx, burst, dust, note, shake, hurt, circHit, hope: () => addHope(S.boss, S) });
  const setFrame = (state) => { S = state; BAN_S = (CAT_H * cfg.ratio) / BANANA_BOSS.H; };
  const hitbox = (r, color) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.restore(); };
  const ink = (txt, x, y, stroke, w, fill) => {
    ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y);
    ctx.fillStyle = fill; ctx.fillText(txt, x, y);
  };
  const BG = {
    reach: 0.42, linger: 0.12, back: 0.4,     // มือพุ่ง → ค้างที่ปลาย → ดึงกลับ (วิ)
    rise: 0.34, slam: 0.14, press: 0.15,      // ตะครุบ: ยกสูงเหนือน้อง → ฟาดลง → กดค้าง (สั้น: กระโดดชั้นเดียวยังมีช่อง ~0.28 วิ · สองชั้นง่ายกว่า)
    lift: 0.25, mash: 1.5, pull: 2.6,         // โดนจับ: ยกขึ้น → กดรัว 1.5 วิ · แบบลาก 2.6 วิ (ผู้ใช้ 28 พ.ย.: ลากช้าลง)
    mashK: 1.4, pullK: 1.8,                   // ต้องกดดิ้นมากขึ้น (× จำนวนกดตั้งต้น · ผู้ใช้ 28 พ.ย.) — อุ้ม × 1.4 · ลาก × 1.8
    shake: 0.45, toss: 0.32, roll: 0.5,       // ไม่หลุด: เขย่า → โยน → กลิ้งกลับที่
    laugh: 0.9,                               // ลากเข้าปากไม่ทัน: หุบปากหัวเราะก่อนขว้างทิ้ง (วิ)
    escape: 0.5, stun: 1.7,                   // หลุด: ดีดตัวกลับที่ · บอสมึน
    rageNeed: 1.4, rageWarn: 0.7,             // บอสโกรธ: ต้องกดมากขึ้น 40% · เตือนสั้นลง 30%
    cling: 3.0,                               // ลูกสมุนเกาะนานสุดก่อนกัด (วิ)
  };
  // ลำดับท่าตามเฟส · ท่าคว้าไม่ติดกัน (ผู้เล่นไม่รู้สึกโดนขังนาน) · ขึ้นเฟสใหม่เริ่มนับใหม่
  const BAN_PLAN = team?.plan || [
    // ไม่มีท่ากระแทกพื้นแล้ว (ผู้ใช้ 28 พ.ย.: มีท่าตอผุดแทน) — โค้ดท่ายังอยู่ (case 'slam') เผื่อเปิดคืน
    ['throw', 'grabLow', 'plant', 'grabHigh', 'laser'],
    ['grabAbove', 'throw', 'laser', 'cling', 'plant', 'grabLow:pull', 'throw', 'grabHigh'],
    ['grabHigh', 'laser', 'throw', 'cling', 'plant', 'grabAbove', 'throw', 'laser', 'grabLow:pull', 'plant'],
  ];
  const BAN_HINT = {
    throw: 'ปากล้วย: เส้นฟ้า = กระโดด · เส้นชมพู = หมอบ',
    slam: 'กระแทกพื้น: กระโดดข้ามคลื่นดิน!',
    grabLow: 'คว้าเรียดพื้น: กระโดดข้ามมือ!',
    grabHigh: 'คว้าระดับหัว: หมอบลอด!',
    grabAbove: 'ตะครุบจากบน: ดูเงามือ แล้วกระโดดให้ลอยอยู่ตอนมือฟาดลง',
    cling: 'ลูกสมุนวิ่งตามมา! กระโดดหลบตอนมันกระโจน',
    laser: 'เลเซอร์หัวปลี: เส้นชมพู = หมอบหลบใต้ลำแสง!',
    plant: 'ปลูกกล้วยตอผุด: พื้นนูนตรงไหน ตอผุดตรงนั้น — กระโดดข้ามทีละต้น',
    ...team?.hints,
  };
  // เสียงตามเวลาในท่า (ชุดเดียวกับ monster-lab) — ยิงตอนเวลาในท่าข้ามจุดนั้น
  const BAN_CUE = {
    enter: [[0, 'bananaDrop'], [0.55, 'bananaLand'], [1.15, 'bananaRoar']],
    throw: [[0.05, 'bananaReach'], [0.36, 'bananaPluck'], [0.55, 'bananaWindup'], [BANANA_BOSS_ACT.throw.release - 0.05, 'bananaThrow']],
    slam: [[0, 'bananaSlamCharge'], [0.45, 'bananaJump'], [BANANA_BOSS_ACT.slam.land, 'bananaSlam']],
    laser: [[0, 'bananaSlamCharge'], [0.3, 'stumpBurstCharge'], [BANANA_BOSS_ACT.laser.fire, 'stumpBurst'], [BANANA_BOSS_ACT.laser.fire + 0.05, 'bananaRoar']],
    plant: [[0, 'bananaSlamCharge'], [BANANA_BOSS_ACT.plant.slam, 'bananaSlam'], [BANANA_BOSS_ACT.plant.slam + 0.1, 'bananaChuckle']],
    defeat: [[0, 'bananaQuake'], [1.1, 'bananaCrownPop'], [1.6, 'bananaFall'], [2.8, 'bananaSparkle']],
    stun: [[0, 'bananaStun']], shakeHold: [[0, 'bananaShake']], toss: [[0, 'bananaToss']],
  };
  const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const banPt = (B, [ux, uy]) => [B.x + ux * BAN_S, G - uy * BAN_S];       // จุดบนตัวบอส (หน่วยบอส) → จอ
  const holdPt = (B) => [B.x - 118 * BAN_S, G - 86 * BAN_S];              // กำมือชูระดับหัวบอส ยื่นออกหน้าตัว (B5) — น้องไม่ถูกตัวบอสบัง
  const mouthPt = (B) => banPt(B, BANANA_BOSS_PT.face);
  const nanaFrom = (B) => banPt(B, BANANA_BOSS_PT.banana);                 // จุดเริ่มกล้วยที่ปา (ตรงกับท่าปาในไฟล์)
  const mashNeed = (B) => Math.round(cfg.mash * (B.rage ? BG.rageNeed : 1));
  function clearBanana(B) {
    B.nanas = []; B.waves = []; B.peels = []; B.mobs = []; B.stumps = []; B.stumpPlan = null; B.aim = null; B.grab = null; B.hand = null; B.force = null; team?.clear();
    S.grab = null; S.cling = null; S.gx = 0; S.peelFly = null; S.peelCatch = null; S.P.mods = S.baseMods;
  }
  function bananaNext(B) {
    const list = BAN_PLAN[Math.min(BAN_PLAN.length - 1, B.crack)];
    const raw = B.force || list[B.cycle % list.length];
    if (!B.force) B.cycle++;
    B.force = null;
    const [id, style] = raw.split(':');
    B.st = 0; B.fired = 0; B.hand = null; B.slamS = false; B.laserHit = false; B.aim = null;
    if (id.startsWith('grab')) {
      B.state = 'grabWind';
      B.grab = { kind: id, style: style || 'lift', ph: 'warn', f: 0, age: 0, tx: PX + (S.gx || 0) };
      play('bananaGrabWarn');
    } else if (id === 'cling') { B.state = 'summon'; play('bananaCall'); }
    else if (team?.has(id)) { B.state = 'team'; team.start(id, B.rage); }
    else B.state = id;
    if (id === 'throw') { B.throwN = (B.throwN || 0) + 1; const a = B.throwN % 2 ? 'low' : 'mid'; B.lanes = B.rage ? [a, a === 'low' ? 'mid' : 'low'] : [a]; }
    if (!B.seen[id]) { B.seen[id] = 1; if (BAN_HINT[id]) note(BAN_HINT[id], 170); }
  }
  function bananaStep() {
    const B = S.boss, P = S.P, caught = !!S.grab;
    if (!caught) {                                   // โดนจับ = น้องไม่วิ่ง ฉากหยุด
      stepFx(P.update(1, game()));
      if (P.pendingJump) { P.pendingJump = false; jumpFx(P.jump()); }
      S.cam += SPEED.run;
    }
    B.st += 1 / 60;
    if (B.hitT != null) B.hitT += 1 / 60;
    const st = B.st, prev = st - 1 / 60;
    for (const [ts, k] of BAN_CUE[B.state] || []) if (st >= ts && prev < ts + 1e-9) play(k);
    B.rage = B.crack >= rageAt;
    if (B.rage && !B.rageS && B.state === 'idle') { B.rageS = true; play('bananaRoar'); }
    const k = cfg.atkK * (B.rage ? 1.15 : 1);
    const Wt = B.W = cfg.warnT * (B.rage ? BG.rageWarn : 1);
    const b = box();
    if (S.grab) stepGrab(B);
    if (!S.cling && S.gx < 0) S.gx = Math.min(0, S.gx + 1.2);   // หลุดจากลูกสมุนแล้ววิ่งกลับที่
    switch (B.state) {
      case 'defeat':
        if (st < 1.2) B.x += (620 - B.x) * 0.05;
        if (st > 0.3 && st < 1.6) shake(1.5 + 2 * (st / 1.6));
        if (!B.fallS && st >= 2.15) { B.fallS = true; shake(10); }
        if (st > 4.6 && S.phase === 'boss') { S.phase = 'win'; play('bossWin'); showCard('win'); }
        break;
      case 'enter':
        B.x = BOSS_X;
        if (!B.landed && st >= 0.55) { B.landed = true; shake(12); dust(B.x - 60 + S.cam, G, 12); dust(B.x + 60 + S.cam, G, 12); }
        if (st > 1.2 && st < 2.2) shake(3);
        if (st > 2.6) toIdle(B, false);
        break;
      case 'idle':
        // เดินเตร่ (ผู้ใช้ 28 พ.ย. "เอาท่าเดินใส่เข้ามา"): ก้าวเข้าหาน้องแล้วถอยกลับช้า ๆ — ตัววาดใช้ท่าเดินตอนขยับ (ดู walkStep)
        B.x += (BOSS_X - 54 * (0.5 - 0.5 * Math.cos((S.f / 60) * 0.8)) - B.x) * 0.05;
        if (!B.chuckS && st > 0.5 && B.cycle % 2) { B.chuckS = true; play('bananaChuckle'); }
        if (st > (B.rage ? 0.8 : 1.2) / k) bananaNext(B);
        break;
      case 'throw': {
        B.x += (BOSS_X - B.x) * 0.08;
        const R = BANANA_BOSS_ACT.throw.release;
        while (B.fired < B.lanes.length && st >= R + B.fired * 0.3) {
          const ln = B.lanes[B.fired++], [hx, hy] = nanaFrom(B);
          B.nanas.push({ x: hx, y: hy, y0: hy, ty: LANE_Y[ln], vx: -7.2 * k, t: 0, ln, rot: 0 });
          if (B.fired > 1) play('bananaThrow');
        }
        if (st > 2.4) toIdle(B);
        break;
      }
      case 'slam': {
        B.x += (BOSS_X - B.x) * 0.08;
        const L = BANANA_BOSS_ACT.slam.land, n = B.rage ? 2 : 1;
        while (B.fired < n && st >= L + B.fired * 0.38) {
          B.waves.push({ cx: B.x, r: 60 * BAN_S, v: 6.6 * k, h: B.fired ? 34 : 28 }); B.fired++; shake(9);
          dust(B.x - 50 + S.cam, G, 10); dust(B.x + 50 + S.cam, G, 10);
          if (B.fired > 1) play('bananaSlam');
        }
        if (st > 2.4) toIdle(B);
        break;
      }
      case 'laser': stepLaser(B, b, k); break;
      case 'plant': {
        B.x += (BOSS_X - B.x) * 0.08;
        const A = BANANA_BOSS_ACT.plant, n = 5;   // 5 ต้นต่อท่า (ผู้ใช้ 28 พ.ย.) · เตี้ย สูง เตี้ย สูง เตี้ย
        if (!B.slamS && st >= A.slam) { B.slamS = true; shake(10); dust(B.x - 70 * BAN_S + S.cam, G, 12); }
        // ตอผุดหน้าบอสทีละต้น (พื้นนูนเตือนก่อน) แล้วเลื่อนตามพื้นมาหาน้อง · ต้นเตี้ย (กระโดดครั้งเดียว) สลับต้นสูง (กระโดดสองครั้ง)
        // ห่างกัน STUMP_GAP px (ผู้ใช้ 28 พ.ย.: เว้นระยะให้ลงพื้นแล้วกระโดดต้นถัดไปทัน) — ตั้งเวลาไว้ตอนทุบ ผุดต่อได้แม้บอสจบท่าแล้ว
        if (!B.fired && st >= A.slam) {
          B.fired = n;
          const gapF = Math.round((STUMP_GAP * (B.rage ? 0.88 : 1)) / SPEED.run);
          B.stumpPlan = Array.from({ length: n }, (_, i) => ({ f: S.f + Math.round(0.15 * 60) + i * gapF, tall: i % 2 === 1, i }));
        }
        if (st > BAN_DUR.plant) { B.slamS = false; toIdle(B); }
        break;
      }
      case 'grabWind': stepGrabWarn(B, Wt); break;
      case 'grabLow': case 'grabHigh': case 'grabAbove': stepReach(B, b, k); break;
      case 'summon': stepSummon(B); break;
      case 'team': B.x += ((team.bossX ?? BOSS_X) - B.x) * 0.06; if (team.step(S, B, b)) toIdle(B); break;
      case 'stun': if (st > BG.stun) toIdle(B); break;
      // hold / pull / shakeHold / toss = stepGrab คุมเอง
    }
    walkStep(B);
    // ── ของที่บอสปล่อย (หยุดตอนโดนจับ) ──
    if (!caught) {
      for (const s of B.nanas) {                       // กล้วยหมุน: ออกจากมือแล้วลงเลนใน 18 เฟรม
        s.t++; s.x += s.vx; s.rot -= 0.32; s.y = s.y0 + (s.ty - s.y0) * Math.min(1, (s.t / 18) ** 0.7);
        if (!s.hit && circHit(b, s.x, s.y, s.ln === 'low' ? 11 : 10)) { s.hit = true; hurt(); fx('hit', s.x, s.y); burst(s.x + S.cam, s.y, 10, 'crumb', 5); }
      }
      B.nanas = B.nanas.filter((s) => s.x > -60 && !s.hit);
      for (const r of B.waves) {                       // คลื่นดิน: สันหน้าชนตอนเท้าต่ำกว่าความสูงสัน
        r.r += r.v;
        const fx2 = r.cx - r.r;
        if (!r.hitDone && fx2 < b.x + b.w + 4 && fx2 + 24 > b.x && b.y + b.h > G - r.h + 4) { r.hitDone = true; hurt(); }
      }
      B.waves = B.waves.filter((r) => r.cx - r.r > -150);
      if (B.stumpPlan) for (const q of B.stumpPlan.filter((q) => S.f >= q.f)) {
        B.stumps.push({ wx: B.x - 78 * BAN_S + S.cam, h: (q.tall ? STUMP_TALL : STUMP_LOW) / BAN_S, tall: q.tall, f0: S.f, seed: q.i + B.cycle * 7, hit: false, popS: false });
        B.stumpPlan = B.stumpPlan.filter((x) => x !== q);
      }
      for (const p of B.stumps) {                      // ต้นกล้วยตอ: ติดพื้น (เลื่อนตามฉาก) · ชนตอนโผล่แล้ว
        const q = stumpQ(p), sx = p.wx - S.cam;
        if (!p.rumbleS) { p.rumbleS = true; play('bananaStumpRumble'); }
        if (!p.popS && q.rise > 0) { p.popS = true; play('bananaStumpPop', p.h, p.seed); shake(3); }
        // ชนวัดกับภาพตัวน้อง (กล่องชนปกติเตี้ยกว่าภาพ — หัว/หูแตะใบก็ต้องนับ)
        const bv = { x: b.x, y: S.P.y - CAT_H * (S.P.sliding ? 0.9 : 1.15), w: b.w, h: CAT_H * (S.P.sliding ? 0.9 : 1.15) - 4 };
        if (!p.hit && q.rise > 0.3 && stumpBoxes(p, q, sx).some((r) => overlap(bv, r))) { p.hit = true; hurt(); }
      }
      B.stumps = B.stumps.filter((p) => p.wx - S.cam > -120);
      stepBossStars(B, b);
      stepPeels(B, b);
      stepMinions(B);
    }
    // แถบความหวังเต็ม → บอสเวียนหัว → พลังแห่งความหวัง (บอสกล้วยใช้ท่าพิเศษเสมอ — เล็งหน้าบอส)
    const busy = ['tired', 'defeat', 'enter', 'grabLow', 'grabHigh', 'grabAbove', 'hold', 'pull', 'shakeHold', 'toss'].includes(B.state) || S.grab || S.cling || B.mobs.length;
    if (S.phase === 'boss' && !busy && canClash(B)) {
      B.state = 'tired'; B.st = 0; B.nanas = []; B.waves = []; B.stumps = []; B.stumpPlan = null; B.aim = null; B.stars = []; B.grab = null; B.hand = null;
      play('hopeFull'); play('bananaTired');
      hopeStart(B);
    }
  }
  // ── เลเซอร์หัวปลี (ผู้ใช้ 28 พ.ย.: "ให้อยู่นิ่ง ๆ ตอนฉีดออกมา ให้ผู้เล่นหมอบหลบ"): ชาร์จ (เส้นชมพูเตือน = หมอบ) → ยิงค้างนิ่ง ──
  //   ลำแสงเล็งจากลูกแสงผ่านตัวน้องที่ความสูง LASER_AT × ความสูงน้อง (ผู้ใช้ 28 พ.ย.: สูงขึ้น เฉียดเหนือหัวตอนหมอบ) · ค้างตลอดช่วงยิง · ชนได้ครั้งเดียวต่อท่า
  //   ชนวัดจากความสูงภาพน้อง (ไม่ใช่กล่องชนปกติที่เตี้ยกว่าภาพ): ยืน = หัวสูง CAT_H × 1.28 โดน · หมอบ = สูง CAT_H × LASER_CROUCH รอด
  const LASER_THIN = 0.25, LASER_HALF = 8, LASER_AT = 1.19, LASER_CROUCH = 1.06, LASER_Y = () => G - CAT_H * LASER_AT;
  const BAN_DUR = { laser: 3.2, plant: 3.5 };
  // ต้นกล้วยตอ (ผู้ใช้ 28 พ.ย.): สูงขึ้น · ต้นเตี้ย = กระโดดครั้งเดียวข้ามได้สบาย · ต้นสูง = ต้องกระโดดสองครั้ง (เท้าชั้นเดียวไม่พ้น)
  //   คิดจากความสูงเท้าตอนกระโดดจริง (ฟิสิกส์ Player) — เปลี่ยนแรงกระโดดเมื่อไหร่ ความสูงตอตามเอง · ระยะห่าง STUMP_GAP px ให้ลงพื้นแล้วกระโดดต้นถัดไปทัน
  const FEET_1 = jumpTop(999).reach - BODY.standH + 4, FEET_2 = JUMP_REACH_EASY - BODY.standH + 4;
  // ความสูงรวมทั้งต้น (ลำต้น + ใบตองทุกต้น · ผู้ใช้ 28 พ.ย.) → ลำต้น = รวม ÷ STUMP_TOTAL
  const STUMP_LOW = (FEET_1 * 0.72) / STUMP_TOTAL, STUMP_TALL = (FEET_1 + (FEET_2 - FEET_1) * 0.42) / STUMP_TOTAL;
  // ระยะห่าง: อย่างน้อย 420 px (ตามเส้นผู้ใช้) และพอให้กระโดดสองครั้งข้ามต้นสูง ลงพื้น แล้วตั้งตัวก่อนถึงต้นถัดไป (+140 px)
  const STUMP_GAP = Math.max(420, jumpTop(JUMP_APEX).air * SPEED.run * 0.75 + 140);
  function laserAim(B) {
    const [ox, oy] = banPt(B, BANANA_BOSS_PT.laserOrb);
    return Math.atan((LASER_Y() - oy) / Math.max(40, ox - PX));
  }
  function stepLaser(B, b, k) {
    const A = BANANA_BOSS_ACT.laser, st = B.st;
    B.x += (BOSS_X - B.x) * 0.08;
    if (st > BAN_DUR.laser) { B.aim = null; B.laserHit = false; toIdle(B); return; }
    B.aim = laserAim(B);
    if (st < A.fire || st > A.end || B.laserHit || S.grab) return;
    const [ox, oy] = banPt(B, BANANA_BOSS_PT.laserOrb), tan = Math.tan(B.aim);
    const top = S.P.y - CAT_H * (S.P.sliding ? LASER_CROUCH : 1.28), bot = S.P.y - 4;   // วัดจากภาพจริง: หมอบ (ท่าหมอบโมจิ หูตั้ง) ≈ 1.05 · วิ่งยืน ≈ 1.28 เท่า CAT_H
    for (const xs of [b.x, b.x + b.w / 2, b.x + b.w]) {
      const dist = ox - xs;
      if (dist < 0) continue;
      const ly = oy + dist * tan;
      if (ly < G && ly > top - LASER_HALF && ly < bot + LASER_HALF) { B.laserHit = true; hurt(); fx('hit', xs, ly); break; }
    }
  }
  /** ต้นกล้วยตอในด่าน: เตือน → โผล่ (เด้งเกินนิด) → ค้างจนเลื่อนพ้นจอ — ค่าส่งให้ drawBananaStump */
  function stumpQ(p) {
    const A = BANANA_BOSS_ACT.plant, d = (S.f - p.f0) / 60 - A.warn;
    if (d < 0) return { warn: 1 + d / A.warn, rise: 0, sway: 0, dirt: -1 };
    const u = Math.min(1, d / A.rise), s2 = 1.7, up = 1 + (s2 + 1) * (u - 1) ** 3 + s2 * (u - 1) ** 2;
    return { warn: 0, rise: d < A.rise ? up : 1, sway: Math.exp(-d * 6) * Math.sin(d * 26) * 0.09, dirt: d < 0.55 ? d / 0.55 : -1 };
  }
  /** กล่องชนของตอ (แคบกว่าภาพนิด ไม่รวมใบเน่าที่โคน/ใบบนยอด) */
  /** กล่องชนของตอ = ทุกส่วนที่เห็น (ลำต้น ใบเน่า ยอดอ่อน ใบกล้วย) — แตะขอบก็เจ็บ (ผู้ใช้ 28 พ.ย.) */
  const stumpBoxes = (p, q, sx) => bananaStumpHit(sx, G, BAN_S, { ...q, h: p.h, tall: p.tall, seed: p.seed });
  /** ท่าเดินของบอสกล้วย: ยืนเฉย (idle) แต่ตัวกำลังเลื่อน = ใช้ท่าเดิน · รอบก้าวตามความเร็ว · เสียงตึ้บตอนเท้าลง */
  const WALK_LOOP = 1.2;
  function walkStep(B) {
    const v = B.px == null ? 0 : Math.abs(B.x - B.px);
    B.px = B.x;
    // ทุกท่าที่ตัวกำลังเลื่อน = ขาก้าว (ผู้ใช้ 28 พ.ย.) · ยืนเฉย = ท่าเดินทั้งตัว · ท่าอื่น = ขาก้าวซ้อนบนท่า · ท่าไฟล์ทั้งตัว/ฉากพิเศษไม่ก้าว
    const can = !['defeat', 'enter', 'tired', 'laser', 'plant'].includes(B.state) && !S.grab;
    B.walking = can && (v > 0.18 || (B.walking && v > 0.06));
    if (!B.walking) return;
    const t0 = B.walkT || 0;
    B.walkT = t0 + (1 / 60) * clamp(v / 0.4, 0.7, 1.8);
    for (const at of [0.3, 0.9]) {   // เท้าซ้าย/ขวาลงพื้น (จังหวะเดียวกับ monster-lab)
      const a = t0 % WALK_LOOP, b2 = B.walkT % WALK_LOOP;
      if ((a < at && b2 >= at) || (b2 < a && (a < at || b2 >= at))) { play('bananaStep'); shake(1.2); }
    }
  }
  // ── ท่าคว้า: เตือน → พุ่ง ──
  function stepGrabWarn(B, Wt) {
    const g = B.grab;
    g.age++;
    B.x += (BOSS_X - B.x) * 0.08;
    if (B.st < Wt) return;
    B.state = g.kind; B.st = 0; g.ph = 'out'; g.f = 0;
    g.from = banPt(B, BANANA_BOSS_PT.shoulder);
    g.to = g.kind === 'grabLow' ? [PX - 70, G - 14] : [PX - 70, G - 38];   // เลยตัวน้องไปนิด แล้วดึงกลับ
    B.hand = g.from.slice();
    play('bananaGrabReach');
  }
  function stepReach(B, b, k) {
    const g = B.grab, rest = banPt(B, BANANA_BOSS_PT.fist);
    g.age++; const f = ++g.f / 60;
    let hit = false;
    const back = () => { const u = Math.min(1, f / BG.back); B.hand = lerp2(g.end, rest, ease01(u)); return u >= 1; };
    if (g.kind !== 'grabAbove') {
      // คว้าพื้น/ระดับหัว: มือพุ่งเป็นเส้นตรงในเลน (พื้น = กระโดด · ระดับหัว = หมอบ) · ชนเฉพาะมือ
      const T = BG.reach / Math.min(1.3, k);
      if (g.ph === 'out') { const u = Math.min(1, f / T); B.hand = lerp2(g.from, g.to, 1 - (1 - u) ** 2); if (u >= 1) { g.ph = 'linger'; g.f = 0; } }
      else if (g.ph === 'linger') { if (f >= BG.linger) { g.ph = 'back'; g.f = 0; g.end = B.hand.slice(); } }
      else if (back()) return grabDone(B, true);
      if (g.ph !== 'back' && circHit(b, B.hand[0], B.hand[1], 14)) hit = true;
    } else {
      // ตะครุบ: ยกสูงเหนือเงา → ฟาดลงตรงเงา (ตำแหน่งน้องตอนเริ่มเตือน) → กดค้าง → ดึงกลับ · ลอยอยู่ตอนกดค้าง = รอด
      const top = [g.tx + 24, G - 200], bot = [g.tx, G - 20];
      if (g.ph === 'out') { const u = Math.min(1, f / BG.rise); B.hand = lerp2(g.from, top, ease01(u)); if (u >= 1) { g.ph = 'slam'; g.f = 0; } }
      else if (g.ph === 'slam') { const u = Math.min(1, f / BG.slam); B.hand = lerp2(top, bot, u * u); if (u >= 1) { g.ph = 'press'; g.f = 0; shake(7); dust(bot[0] + S.cam, G, 10); play('bananaGrabSlam'); } }
      else if (g.ph === 'press') { if (f >= BG.press) { g.ph = 'back'; g.f = 0; g.end = B.hand.slice(); } }
      else if (back()) return grabDone(B, true);
      if (g.ph === 'press' && overlap(b, { x: g.tx - 23, y: G - 40, w: 46, h: 40 })) hit = true;
    }
    if (hit && S.inv <= 0) catchCat(B, g.style);
  }
  /** มือว่างกลับมา = หลบได้ → รางวัลคนหลบเก่ง: ความหวัง +1 ทันที */
  function grabDone(B, dodged) {
    if (dodged) { play('bananaGrabMiss'); addHope(B, S); fx('star', PX + 10, S.P.y - 50); note('หลบได้! ความหวัง +1', 90); }
    toIdle(B);
  }
  // ── โดนจับ → มินิเกมดิ้นหลุด ──
  function catchCat(B, style) {
    const P = S.P;
    P.setSlide(false); P.y = G; P.vy = 0; P.onGround = true; P.jumps = 0;
    B.nanas = []; B.waves = [];
    if (S.cling) dropCling('fall');
    S.grab = { ph: style === 'pull' ? 'pull' : 'lift', f: 0, taps: 0, need: Math.round(mashNeed(B) * (style === 'pull' ? BG.pullK : BG.mashK)), style, from: (B.hand || holdPt(B)).slice(), kick: 0, cx: PX + (S.gx || 0), cat: null };
    B.grab = null;
    B.state = style === 'pull' ? 'pull' : 'hold'; B.st = 0;
    shake(5); play('bananaGrabCatch'); breakCombo(); mark('hurt');   // บอกวิธีด้วยแถบดิ้นหลุดเอง (ไม่ขึ้นป้ายซ้ำ)
    S.notice = 0;
  }
  function mashTap() {
    const g = S.grab;
    if (!g || !MASH_PH.includes(g.ph)) return;
    g.taps++; g.kick = 8;
    play('bananaMash', g.taps, g.need);
    burst(PX + S.cam + (g.ph === 'pull' ? (g.catX || PX) - PX : 0), G - 40, 3, 'mint', 3);
    if (g.taps >= g.need) grabEscape(S.boss);
  }
  function stepGrab(B) {
    const g = S.grab;
    g.f++;
    if (g.kick > 0) g.kick--;
    const T = g.f / 60;
    switch (g.ph) {
      case 'lift': { const u = Math.min(1, T / BG.lift); B.hand = lerp2(g.from, holdPt(B), ease01(u)); if (u >= 1) { g.ph = 'mash'; g.f = 0; } break; }
      case 'mash': {
        const [hx, hy] = holdPt(B);
        B.hand = [hx + (g.kick ? Math.sin(g.kick * 2.4) * 4 : 0), hy - (g.kick ? g.kick * 0.4 : 0)];   // ดิ้นแรง มือบอสสะเทือน
        if (T >= BG.mash) grabFail(B);
        break;
      }
      case 'pull': {
        // ลากเข้าหาปาก (ทางเลือก): ยิ่งกดช้ายิ่งใกล้ · กดรัวดันกลับ (ครบ = หลุด) · ถึงปาก = งั่ม!
        const u = T / BG.pull, pos = clamp(u * 1.3 - (g.taps / g.need) * 0.9, 0, 1), m = mouthPt(B);
        g.pos = pos;
        g.catX = g.cx + (m[0] - 30 - g.cx) * ease01(pos);
        B.hand = [g.catX + 6, G - 30 - pos * 8];
        // ถึงปาก (ดิ้นไม่ทัน · ผู้ใช้ 28 พ.ย.): หุบปากยิ้ม หัวเราะ แล้วขว้างน้องทิ้ง
        if (pos >= 1 || u >= 1.6) { g.ph = 'laugh'; g.f = 0; B.state = 'pullLaugh'; B.st = 0; g.mouth = 1; play('bananaRoar'); note('ไม่ทันแล้ว!', 80); }
        break;
      }
      case 'laugh': {                                 // หัวเราะค้างกำน้องไว้หน้าปาก → ขว้าง
        if (T >= BG.laugh) {
          g.ph = 'toss'; g.f = 0; g.from = (renderedHand && B.P && B.P.handAt ? B.P.handAt : B.hand || holdPt(B)).slice(); B.state = 'toss'; B.st = 0; B.hand = null;
          S.inv = 0; hurt();
          if (!S.grab) return;
        }
        break;
      }
      case 'shake': {
        // แวบแรก (ท่าเริ่มเขย่า แขนยื่น) มือตามจุดกำ · จากนั้นท่าชูแขนเขย่า (ภาพนักวาด) — ตัววาดเขย่าเอง ไม่ส่งจุดมือ
        if (T < 0.22) B.hand = lerp2(g.shakeFrom, holdPt(B), Math.min(1, g.f / 8));
        else B.hand = null;
        if (T >= BG.shake + 0.22) {
          g.ph = 'toss'; g.f = 0; g.from = (renderedHand && B.P && B.P.handAt ? B.P.handAt : holdPt(B)).slice(); B.state = 'toss'; B.st = 0; B.hand = null;
          S.inv = 0; hurt();
          if (!S.grab) return;                         // หัวใจหมด → ฉากแพ้ (lose ล้าง S.grab แล้ว)
        }
        break;
      }
      case 'toss': {                                  // ในกำมือตอนง้าง-เหวี่ยง → หลุดกลางวง ลอยโค้งไปทางซ้าย ตีลังกา แล้วตกพื้น
        const rel = BANANA_BOSS_ACT.toss.release;
        if (T < rel) { if (renderedHand && B.P && B.P.handAt) g.from = B.P.handAt.slice(); g.cat = null; break; }
        const u = Math.min(1, (T - rel) / BG.toss), x1 = PX - 70;
        g.cat = { x: g.from[0] + (x1 - g.from[0]) * u, feet: g.from[1] + CAT_H * 0.6 + (G - g.from[1] - CAT_H * 0.6) * u - Math.sin(u * Math.PI) * 60, rot: -u * TAU * 1.2, pose: 'roll', k: 0 };
        if (u >= 1) { g.ph = 'roll'; g.f = 0; dust(x1 + S.cam, G, 8); play('land'); shake(4); }
        break;
      }
      case 'roll': {                                  // กลิ้งกลับที่เดิม (C7 สองเฟรม: ม้วน → กางขาจะลุก)
        const u = Math.min(1, T / BG.roll), x1 = PX - 70;
        g.cat = { x: x1 + (PX - x1) * ease01(u), feet: G, rot: ease01(u) * TAU, pose: 'roll', k: u };
        if (u >= 1) grabEnd(B, false);
        break;
      }
      case 'escape': {                                // ดีดตัวหลุด ตีลังกากลับที่ (C4)
        const u = Math.min(1, T / BG.escape);
        g.cat = { x: g.from[0] + (PX - g.from[0]) * u, feet: g.from[1] + CAT_H * 0.6 + (G - g.from[1] - CAT_H * 0.6) * u - Math.sin(u * Math.PI) * 70, rot: -u * TAU, pose: 'flip', k: u };
        if (u >= 1) { dust(PX + S.cam, G, 6); play('land'); grabEnd(B, true); }
        break;
      }
    }
  }
  function grabFail(B) {
    const g = S.grab;
    g.ph = 'shake'; g.f = 0; g.shakeFrom = (B.hand || holdPt(B)).slice();
    B.state = 'shakeHold'; B.st = 0;
    note('ดิ้นไม่หลุด!', 80);
  }
  function grabEscape(B) {
    const g = S.grab;
    g.ph = 'escape'; g.f = 0; g.from = (B.hand || holdPt(B)).slice(); B.hand = null;
    B.state = 'stun'; B.st = 0; B.hitT = 0;
    shake(6); play('bananaEscape'); burst(g.from[0] + S.cam, g.from[1], 14, 'mint', 6);
    addHope(B, S); fx('star', g.from[0], g.from[1] - 20);
    note('ดิ้นหลุด! สวนกลับด้วยเปลือกกล้วย', 150);
    // สวนกลับ (ผู้ใช้ 28 พ.ย.): น้องดีดตัวกลับที่เดิมก่อน → กล้วยปอก (public/ui/peeled-banana.svg) โผล่ในมือน้อง → น้องปาเข้าหน้าบอสเอง (ไม่ต้องวิ่งเก็บ ไม่ลอยมาจากบอส)
    B.peelNext = true;
  }
  function grabEnd(B, escaped) {
    S.grab = null; B.hand = null;
    const P = S.P; P.y = G; P.vy = 0; P.onGround = true; P.jumps = 0;
    S.inv = Math.max(S.inv, 40);
    if (!escaped) toIdle(B);   // หลุด: บอสมึนต่อจนครบเวลา (stun) แล้วค่อยกลับท่ายืน
    if (escaped && B.peelNext) { B.peelNext = false; S.peelFly = { f: 0, from: catHandPt() }; play('bananaPeelPick'); }   // น้องหยิบกล้วยปอกขึ้นมาปาเอง (ผู้ใช้ 28 พ.ย.)
  }
  // ── เปลือกกล้วย: ร่วง → นอนบนพื้น (เลื่อนตามฉาก) → น้องวิ่งชน = เก็บ → ปาโค้งเข้าหน้าบอสเอง ──
  const PEEL_CATCH = 36;                                                    // เฟรมที่เปลือกลอยจากหัวบอสมาเข้ามือน้อง
  const catHandPt = () => [PX + 14 + (S.gx || 0), S.P.y - 34];
  function stepPeels(B, b) {
    for (const p of B.peels) {
      p.f++;
      const u = Math.min(1, p.f / 30), sx = p.wx - S.cam;
      if (!p.landed) { p.x = p.x0 + (sx - p.x0) * u; p.y = p.y0 + (G - 4 - p.y0) * u - Math.sin(u * Math.PI) * 90; p.rot = u * 5; if (u >= 1) { p.landed = true; play('bananaPeelDrop'); } }
      else {
        p.x = sx; p.y = G - 4; p.rot = 0;
        if (!p.got && overlap(b, { x: sx - 16, y: G - 26, w: 32, h: 26 })) { p.got = true; play('bananaPeelPick'); S.peelFly = { f: 0, from: [PX + 14 + (S.gx || 0), S.P.y - 34] }; }
      }
    }
    B.peels = B.peels.filter((p) => !p.got && (!p.landed || p.x > -40));
    const pc = S.peelCatch;
    if (pc && ++pc.f >= PEEL_CATCH) {                 // เปลือกถึงมือ → ปาสวนทันที (ท่าปาของน้อง C5 — รอไฟล์ ตอนนี้ใช้ท่าวิ่งเดิม)
      S.peelCatch = null; play('bananaPeelPick');
      S.peelFly = { f: 0, from: catHandPt() };
    }
    const pf = S.peelFly;
    if (!pf) return;
    pf.f++;
    if (pf.f === 6) play('bananaGrabMiss');
    if (pf.f === 32) {                                // โดนหน้าบอส "แปะ!"
      B.hitT = 0; play('bananaPeelHit'); shake(6);
      const [mx, my] = mouthPt(B);
      fx('hit', mx, my); burst(mx + S.cam, my, 14, 'crumb', 6);
      addHope(B, S); fx('star', mx, my - 20);
      note('ปาเปลือกโดน! ความหวัง +1', 110);
    }
    if (pf.f >= 40) S.peelFly = null;
  }
  // ── ลูกสมุนช่วยคว้า (ทางเลือก): "!" ขอบซ้าย → วิ่งตาม → กระโจน → เกาะขา / พลาด → สะบัดหลุด / กัด ──
  function stepSummon(B) {
    B.x += (BOSS_X - B.x) * 0.06;
    if (!B.fired && B.st >= 0.35) { B.fired = 1; B.mobs.push({ ph: 'warn', f: 0, x: -60, y: G, alt: 0, rot: 0 }); note(BAN_HINT.cling, 140); }
    if ((B.fired && !B.mobs.length && !S.cling) || B.st > 8) toIdle(B);
  }
  function stepMinions(B) {
    const P = S.P, catX = PX + (S.gx || 0);
    for (const m of B.mobs) {
      m.f++;
      const T = m.f / 60;
      if (m.ph === 'warn') { if (T >= 0.75) { m.ph = 'run'; m.f = 0; play('mobScurry'); } }
      else if (m.ph === 'run') { m.x += 4.4; if (m.x >= catX - 96) { m.ph = 'leap'; m.f = 0; m.x0 = m.x; play('mobDash'); } }
      else if (m.ph === 'leap') {
        const u = Math.min(1, m.f / 22);
        m.x = m.x0 + (catX - 18 - m.x0) * u; m.alt = Math.sin(u * Math.PI) * 34;
        if (u >= 1) {
          m.alt = 0;
          if (P.y > G - 30 && S.inv <= 0 && !S.grab) {   // น้องอยู่ติดพื้น = โดนเกาะ
            m.ph = 'cling'; m.f = 0; m.shakes = 0; m.jolt = 0; S.cling = m;
            P.mods = { ...S.baseMods, jump: 0.85 };
            play('mobCling'); note('ลูกสมุนเกาะขา! กระโดด 2 ทีสะบัดหลุด', 130);
          } else {                                       // ลอยอยู่ = หลบได้ (รางวัลคนหลบ)
            m.ph = 'miss'; m.f = 0; play('mobStomp');
            addHope(B, S); fx('star', catX, G - 70); note('หลบลูกสมุนได้! ความหวัง +1', 90);
          }
        }
      }
      else if (m.ph === 'cling') {
        S.gx = Math.max(-110, S.gx - 0.7);             // วิ่งช้าลง = ถอยหลังบนจอ
        m.x = catX - 16; m.y = P.y;
        if (m.jolt > 0) m.jolt--;
        if (T >= BG.cling) { S.inv = 0; hurt(); play('mobBite'); dropCling('bite'); }
      }
      else if (m.ph === 'flung') { m.x += m.vx; m.fy += m.vy; m.vy += 0.55; m.rot += 0.35; }
      else if (m.ph === 'miss') m.x -= SPEED.run;
    }
    B.mobs = B.mobs.filter((m) => !(m.ph === 'flung' && m.f > 60) && !(m.ph === 'miss' && m.f > 84));
  }
  function clingShake() {
    const m = S.cling;
    if (!m) return;
    m.shakes++; m.jolt = 10; play('mobShakeOff');
    if (m.shakes >= 2) dropCling('flung');
  }
  function dropCling(how) {
    const m = S.cling;
    if (!m) return;
    S.cling = null; S.P.mods = S.baseMods;
    m.ph = 'flung'; m.f = 0; m.fy = m.y - 16; m.vx = -4.2; m.vy = how === 'flung' ? -9 : -4; m.rot = 0;
    if (how === 'flung') { play('mobFling'); const B = S.boss; addHope(B, S); fx('star', m.x, m.fy - 20); note('สะบัดหลุด! ความหวัง +1', 90); }
  }

  /** น้องระหว่างโดนคว้า — ช่อง C1–C8: มีไฟล์นักวาด = วาดไฟล์ · ยังไม่มี = drawCat2 + ค่าท่าชั่วคราว (หมุนรอบกลางตัว) */
  function drawGrabCat(x, feet, pose, rot = 0, o = {}) {
    const D = GRAB_CAT_POSE[pose], cy = feet - CAT_H * 0.5;
    ctx.save();
    if (S.inv > 0 && Math.floor(S.inv / 5) % 2) ctx.globalAlpha = 0.45;
    if (rot) { ctx.translate(x, cy); ctx.rotate(rot); ctx.translate(-x, -cy); }
    if (!drawSlot(ctx, D.slot, x, feet, CAT_H * 1.3, { t: S.f / 60 })) drawCat2(ctx, x, feet, CAT_S, getSkin(), S.f, { k: 1, shape: D.shape(S.f, o) });
    ctx.restore();
  }
  /** น้องในกำมือ (เรียกจากตัววาดบอสระหว่างวาดแขน → มือวาดทับกลางตัว) · ถูกลาก = ยืนบนพื้น มือจับหลัง */
  function drawHeldCat(hx, hy) {
    const g = S.grab;
    if (!g) return;
    if (g.ph === 'pull') { drawGrabCat(g.catX ?? PX, G, 'dragged', -0.12 * (g.pos || 0), {}); return; }
    const pose = g.ph === 'lift' ? 'shock' : g.ph === 'shake' ? 'shaken' : 'struggle';
    const jx = g.kick ? Math.sin(g.kick * 2.1) * 3 : 0;
    drawGrabCat(hx + jx, hy + CAT_H * 0.34, pose, 0, { kick: g.kick / 8 });   // กำรอบตัว หัวโผล่พ้นกำมือ (อ่านสีหน้าออก) ขาห้อยดิ้นใต้มือ
  }
  const BAN_POSE = { summon: 'idle', team: 'idle' };   // สถานะเกมที่ใช้ท่าวาดชื่ออื่น
  function drawBananaFight(B) {
    const tt = S.f / 60, g = B.grab;
    // เตือนท่าคว้า: เงามือเหลืองใต้น้อง (E1) + เส้นเลน (ฟ้า = กระโดด · ชมพู = หมอบ) · ตะครุบ = เงาโตขึ้นจนถึงจังหวะฟาด
    if (g) {
      const total = B.W + (g.kind === 'grabAbove' ? BG.rise + BG.slam : BG.reach * 0.75);
      const kk = clamp(g.age / 60 / total, 0, 1);
      if (g.kind !== 'grabAbove' && g.ph === 'warn') drawLane(ctx, B.x - 50 * BAN_S, -20, g.kind === 'grabLow' ? G - 14 : G - 38, kk, tt, g.kind === 'grabLow' ? 'low' : 'mid');
      if (g.ph === 'warn' || g.ph === 'out' || g.ph === 'slam') drawHandShadow(ctx, g.kind === 'grabAbove' ? g.tx : PX + (S.gx || 0), G + 2, kk, tt, g.kind === 'grabAbove' ? 52 : 46);
    }
    if (B.state === 'throw' && B.lanes) for (let i = B.fired; i < B.lanes.length; i++) {
      const left = BANANA_BOSS_ACT.throw.release + i * 0.3 - B.st;
      if (left > 0 && left < 0.6) drawLane(ctx, nanaFrom(B)[0], -20, LANE_Y[B.lanes[i]], 1 - left / 0.6, tt, B.lanes[i]);
    }
    if (B.state === 'laser' && B.st < BANANA_BOSS_ACT.laser.fire && B.st > 0.5) {
      const left = BANANA_BOSS_ACT.laser.fire - B.st;
      drawLane(ctx, banPt(B, BANANA_BOSS_PT.laserOrb)[0], -20, LASER_Y(), 1 - Math.min(1, left / (BANANA_BOSS_ACT.laser.fire - 0.5)), tt, 'mid');
    }
    for (const r of B.waves) drawBananaQuake(ctx, r.cx - r.r, G, r.h, tt);
    for (const p of B.stumps) {
      const q = stumpQ(p), sx = p.wx - S.cam;
      drawBananaStump(ctx, sx, G, BAN_S, { ...q, h: p.h, tall: p.tall, seed: p.seed, t: tt });
      if (cfg.hit && q.rise > 0.3) for (const r of stumpBoxes(p, q, sx)) hitbox(r, 'rgba(255,0,0,.8)');
    }
    for (const p of B.peels) drawPeel(ctx, p.x, p.y, 1.5, p.rot, tt, p.landed ? 1 : 0.4);
    const held = S.grab && (HOLD_PH.includes(S.grab.ph) || (S.grab.ph === 'toss' && S.grab.f / 60 < BANANA_BOSS_ACT.toss.release));
    B.P = drawBananaBoss(ctx, B.x, G, BAN_S, {
      state: B.walking && B.state === 'idle' ? 'walk' : BAN_POSE[B.state] || B.state, st: B.walking && B.state === 'idle' ? B.walkT % WALK_LOOP : B.st, t: tt,
      walk: B.walking && B.state !== 'idle' ? 1 : 0, walkT: B.walkT || 0, gaze: -1, hitT: B.hitT, rage: B.rage && B.state !== 'defeat', noThrown: true, noStumps: true,
      mouthOpen: S.grab && S.grab.ph === 'pull' ? ease01(S.grab.pos || 0) : S.grab && S.grab.ph === 'laugh' ? 1 : undefined,
      beamAim: B.state === 'laser' ? B.aim || 0 : null, beamThin: LASER_THIN, beamLen: Math.max(1, (B.x + 80) / (265 * BAN_S)),
      reachTo: B.hand ? [(B.hand[0] - B.x) / BAN_S, (G - B.hand[1]) / BAN_S] : null,
      held: held ? drawHeldCat : null,
    });
    for (const s of B.nanas) { drawBananaThrown(ctx, s.x, s.y, BAN_S * 0.62, s.rot); if (cfg.hit) { ctx.strokeStyle = 'red'; ctx.beginPath(); ctx.arc(s.x, s.y, s.ln === 'low' ? 11 : 10, 0, TAU); ctx.stroke(); } }
    team?.drawBack(ctx, S);
    for (const s of B.stars) drawHopeStarFall(ctx, s.x, s.y, s.ft ?? HOPE_FALL.T, S.f / 60, s.seed || 0, STAR_R);
    if (cfg.hit && B.hand && B.grab) {
      ctx.strokeStyle = 'yellow';
      if (B.grab.kind === 'grabAbove') hitbox({ x: B.grab.tx - 23, y: G - 40, w: 46, h: 40 }, 'rgba(255,220,0,.9)');
      else { ctx.beginPath(); ctx.arc(B.hand[0], B.hand[1], 14, 0, TAU); ctx.stroke(); }
    }
  }
  /** ชั้นหน้าน้อง: ลูกสมุน (เกาะขา = ทับขาน้อง) · เปลือกที่ปา · แถบดิ้นหลุด */
  // กล้วยปอกเปลือกที่น้องปาสวน (ไฟล์ผู้ใช้ peeled_banana_transparent → public/ui/peeled-banana.svg)
  let peeled;
  function drawPeeled(x, y, k, rot) {
    peeled ??= Object.assign(new Image(), { src: '/ui/peeled-banana.svg' });
    if (!peeled.complete || !peeled.naturalWidth) return;
    const sz = CAT_H * 0.62 * (k < 1 ? Math.sin((k * Math.PI) / 2) * 1.12 : 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(peeled, -sz / 2, -sz / 2, sz, sz); ctx.restore();
  }
  function drawBananaFront(B) {
    const tt = S.f / 60;
    team?.drawFront(ctx, S);
    for (const m of B.mobs) {
      const T = m.f / 60;
      if (m.ph === 'warn') { drawBehindWarn(ctx, 28, G - 46, T / 0.75, tt); continue; }
      ctx.save();
      if (m.ph === 'run') { if (!drawSlot(ctx, MINION_POSE.run.slot, m.x, G, CAT_H * 0.95, { t: tt, fps: 10 })) drawBanana(ctx, m.x, G, MIN_S, { state: 'walk', st: T * 1.6, t: tt }); }
      else if (m.ph === 'leap') { if (!drawSlot(ctx, MINION_POSE.leap.slot, m.x, G - m.alt, CAT_H * 0.95)) drawBanana(ctx, m.x, G, MIN_S, { state: 'hop', st: 0.33 + Math.min(1, m.f / 22) * 0.6, t: tt, alt: m.alt / MIN_S }); }
      else if (m.ph === 'cling') {                   // เกาะขาหลังน้อง ตัวเอียงห้อย · โดนกระโดดสะบัด = กระตุก
        const wob = m.jolt ? Math.sin(m.jolt * 1.7) * 0.3 : Math.sin(tt * 9) * 0.06;
        ctx.translate(m.x, m.y + 2); ctx.rotate(-0.45 + wob);
        if (!drawSlot(ctx, MINION_POSE.cling.slot, 0, 0, CAT_H * 0.6)) drawBanana(ctx, 0, 0, MIN_S * 0.62, { state: 'taunt', st: T, t: tt });
      }
      else if (m.ph === 'flung') {
        ctx.globalAlpha = clamp(1 - (m.f - 36) / 24, 0, 1);
        ctx.translate(m.x, m.fy); ctx.rotate(m.rot);
        if (!drawSlot(ctx, MINION_POSE.flung.slot, 0, CAT_H * 0.3, CAT_H * 0.8)) drawBanana(ctx, 0, CAT_H * 0.3, MIN_S * 0.8, { state: 'dizzy', st: T, t: tt });
      }
      else if (m.ph === 'miss') drawBanana(ctx, m.x, G, MIN_S, { state: 'stomp', st: Math.min(1.4, T), t: tt });
      ctx.restore();
    }
    // ป้ายนับสะบัด (ตอนโดนเกาะ)
    if (S.cling) {
      const m = S.cling, left = BG.cling - m.f / 60;
      ctx.save(); ctx.font = '700 15px Mali, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const pop = 1 + (m.jolt ? m.jolt * 0.02 : 0);
      ctx.translate(PX + (S.gx || 0), S.P.y - CAT_H - 22); ctx.scale(pop, pop);
      ink(`กระโดดสะบัด! ${m.shakes}/2`, 0, 0, left < 1 ? '#8A1F3D' : '#4A2366', 4.4, left < 1 ? '#FFD0DE' : '#FFF4DC');
      ctx.restore();
    }
    // เปลือกที่ปา: โค้งจากน้องเข้าหน้าบอส หมุนติ้ว (C5 = ท่าปา — มีไฟล์แล้วค่อยวาดท่าน้องแยก)
    const pc = S.peelCatch;
    if (pc) {   // เปลือกหลุดจากเครือ ลอยโค้งสูงมาเข้ามือน้อง
      const u = pc.f / PEEL_CATCH, [x1, y1] = catHandPt(), [x0, y0] = pc.from;
      drawBananaThrown(ctx, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 120, BAN_S * 0.62, -u * 9);   // ลูกกล้วยแบบที่บอสปา (ผู้ใช้ 28 พ.ย.)
    }
    const pf = S.peelFly;
    if (pf && pf.f < 32) {
      const [mx, my] = mouthPt(B);
      if (pf.f < 6) { const [hx, hy] = catHandPt(); drawPeeled(hx, hy - 6, (pf.f + 1) / 6, -0.3); }   // โผล่ในมือ (เด้งขยาย)
      else { const u = (pf.f - 6) / 26, [x0, y0] = pf.from; drawPeeled(x0 + (mx - x0) * u, y0 + (my - y0) * u - Math.sin(u * Math.PI) * 70, 1, -0.3 + u * 12); }
    }
    // แถบดิ้นหลุด (E3) เหนือกำมือ / เหนือน้องที่ถูกลาก
    const g = S.grab;
    if (g && MASH_PH.includes(g.ph)) {
      const pull = g.ph === 'pull';
      const time = pull ? 1 - clamp(g.pos || 0, 0, 1) : g.ph === 'lift' ? 1 : 1 - g.f / (BG.mash * 60);
      // ใต้น้องที่ห้อยอยู่ (ไม่ชนแถบบน/ป้ายแจ้ง) · ถูกลาก = เหนือหัวน้อง
      const ax = pull ? (g.catX ?? PX) : (B.hand ? B.hand[0] : holdPt(B)[0]);
      const ay = pull ? G - CAT_H - 40 : (B.hand ? B.hand[1] : holdPt(B)[1]) + CAT_H * 0.34 + 34;
      drawMashMeter(ctx, clamp(ax - 12, 90, W - 120), ay, { fill: g.taps / g.need, time, pulse: g.kick / 8, t: tt, label: pull ? 'ดันกลับ! กดรัว' : 'ดิ้นหลุด! กดรัว', hot: S.boss.rage });
    }
  }
  return {
    team,
    step(state) { setFrame(state); bananaStep(); },
    clear(state) { setFrame(state); clearBanana(S.boss); },
    catchCat(state, style) { setFrame(state); catchCat(S.boss, style); },
    mash(state) { setFrame(state); mashTap(); },
    shakeCling(state) { setFrame(state); clingShake(); },
    drawFight(canvas, state) { ctx = canvas; setFrame(state); drawBananaFight(S.boss); },
    drawFront(canvas, state) { ctx = canvas; setFrame(state); drawBananaFront(S.boss); },
    /** จอ iPad: ของที่ยื่นขึ้นเหนือขอบบนของฉาก (คนเรียกตัดขอบให้แล้ว) */
    drawRoof(canvas, state) { ctx = canvas; setFrame(state); if (S.boss.state === 'enter') drawBananaFight(S.boss); team?.drawRoof(ctx, S); },
    drawGrabCat(canvas, state, ...args) { ctx = canvas; setFrame(state); drawGrabCat(...args); },
  };
}
