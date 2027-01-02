
import { VIEW, GROUND_Y as G, PLAYER_X, BODY, SPEED, CAT_LOOK, LIVES } from './config.js';
import { Player } from './player.js';
import { footing } from './level.js';
import { NEUTRAL_MODS } from './talent-run.js';
import { createBananaFight, HOLD_PH, PEEL_ROLL } from './banana-fight.js';
import { createHopeClash } from './hope-clash.js';
import { CLASH_COST } from './weekly-adventure.js';
import { sfx } from './audio.js';
import { getSkin, SKINS } from './skins.js';
import { drawCat2, mojiSkin } from './render/cat2.js';
import { createRunAnim, stepRunAnim, drawCat2Run, drawRunShadow, RUN_K } from './render/cat2-run.js';
import { drawHopeStarBurst, HOPE_FALL, hopeFallAt } from './render/hope-star.js';
import { HOPE, HOPE_CUT, drawHopeRush, drawHopeStrike, drawHopeCounter, drawHopeLetterbox, drawHopeFlash, drawHopeCut } from './render/hope-power.js';
import { BANANA_BOSS, BANANA_BOSS_PT, loadBananaBoss } from './render/bosses/banana.js';
import { loadBanana } from './render/minions/banana.js';
import { coverExt, beginEdges, markEdge } from './render/cover-ext.js';
import { warmThroneArt } from './render/throne.js';
import { drawNightLane, warmTeam } from './render/throne-team.js';
import { ThroneMood } from './throne-scene.js';
import { createThroneTeam, MIN_MOVES, PHASE_NOTES, PHASES, RAGE_AT } from './throne-team.js';
import { loadMini } from './throne-mini.js';

const { W, H } = VIEW;
const PX = PLAYER_X + BODY.standW / 2;
const CAT_S = CAT_LOOK * RUN_K;
const BOSS_X = 760;
const STAR_V = SPEED.run * 0.85;      // ดาวความหวังเลื่อนเข้าหาน้องเร็วเท่าไหร่
const BOSS_SETUP = { need: CLASH_COST, ratio: 2, warnT: 1, atkK: 1, mash: 7, hit: false };
const floor = { speed: SPEED.run, camera: 0, pitsSolid: true, level: { surfaceAt: (...args) => footing([], [], ...args) } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const circHit = (b, x, y, r) => (x - clamp(x, b.x, b.x + b.w)) ** 2 + (y - clamp(y, b.y, b.y + b.h)) ** 2 < r * r;

/** มงกุฎเล็กบนป้ายบอส · on = เฟสที่ยังเหลือ */
function crown(ctx, x, y, on, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-7.5, 5); ctx.lineTo(-8.5, -4); ctx.lineTo(-3.6, -0.6); ctx.lineTo(0, -6.4); ctx.lineTo(3.6, -0.6); ctx.lineTo(8.5, -4); ctx.lineTo(7.5, 5); ctx.closePath();
  ctx.fillStyle = on ? '#FFC94A' : 'rgba(150,120,170,.35)'; ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,248,206,.85)'; ctx.fillRect(-6, 1.6, 12, 1.5); } ctx.restore();
}

const HOPE_POSE = {
  charge: { clasp: 1, crouch: 0.35, mood: 'hurt', mouth: 0.55 },
  blast: { wave: 1, mood: 'hurt', mouth: 1 },
  miss: { mood: 'dizzy', mouth: 0.25, tilt: -0.12 },
};

/** วัดความสูงตัวน้องไว้ก่อน (อ่านพิกเซลกลับจากการ์ดจอ สะดุดได้ถ้าทำกลางทาง) */
export const warmFight = () => void catHeight();
let referenceHeight;
function catHeight() {
  if (referenceHeight) return referenceHeight;
  const surface = document.createElement('canvas');
  surface.width = surface.height = 300;
  const ctx = surface.getContext('2d', { willReadFrequently: true });
  drawCat2(ctx, 150, 260, CAT_S, { sex: 'm', ...SKINS[0], outfit: null }, 600);
  const { data } = ctx.getImageData(0, 0, 300, 300);
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 20) return referenceHeight = 260 - Math.floor(i / 4 / 300);
  }
  return referenceHeight = 60;
}

function jumpTop(doubleAt) {
  const p = new Player();
  p.jump();
  let top = p.y, apex = 0, air = 0;
  for (let i = 1; i < 240; i++) {
    p.update(1, floor);
    if (!apex && p.vy >= 0) apex = i;
    if (i === doubleAt) p.jump();
    top = Math.min(top, p.y);
    air = i;
    if (i > doubleAt && p.onGround) break;
  }
  return { reach: G - (top - BODY.standH + 4), apex, air };
}

export class BananaEncounter {
  constructor(runner) {
    this.runner = runner;
    this.weekly = runner.weekly;
    this.catH = catHeight();
    this.scale = (this.catH * BOSS_SETUP.ratio) / BANANA_BOSS.H;
    this.accumulator = 0;
    this.glide = false;        // โลกช้าอยู่ (เจ้ากล้วยจอมบินเกาะหัวน้อง): ภาพเลื่อนตามเศษก้าว ให้ลื่นเท่าตอนวิ่งปกติ
    this.effects = [];
    this.missedStars = 0;
    this.attempt = null;
    this.phases = PHASES;      // บอสต้องโดนกี่ครั้ง (ด่าน 5 = 5 เฟส · แล็บบอสยังเป็น 3)
    this.retry = false;        // เพิ่งปะทะพลาดในเฟสนี้ = ไม่ต้องรอครบท่าขั้นต่ำอีก
    // แสงของลานบัลลังก์ตามอาการบอส + กองเชียร์บนกำแพง (ฉากหลังอ่านผ่าน weekly.span)
    this.mood = runner.journey?.arena?.mood ?? new ThroneMood();      // วิ่งต่อเข้ามาจากด่าน 4 = ใช้แสงและกองเชียร์ชุดที่เห็นอยู่แล้ว
    this.ouch = false;
    this.weekly.span = { from: runner.camera, mood: this.mood };

    const P = runner.player;
    P.reset();
    P.mods = NEUTRAL_MODS;
    runner.particles.clear();
    const S = this.state = {
      P, baseMods: NEUTRAL_MODS, phase: 'boss', f: 0, cam: runner.camera, inv: 30, hurt: 0,
      shake: 0, gx: 0, anim: runner.journey?.arena ? runner.runAnim : createRunAnim(), boss: {
        kind: 'banana', x: BOSS_X, state: 'enter', st: 0, crack: 0, cycle: 0, fired: 0, seen: {},
        nanas: [], waves: [], peels: [], mobs: [], stumps: [], stars: [],
      },
    };
    const play = (key, ...args) => sfx[key]?.(...args);
    const dust = (...args) => runner.particles.dust(...args);
    const burst = (...args) => runner.particles.burst(...args);
    const note = (text, frames = 150) => {
      runner.noticeText = text;
      runner.noticeFrom = runner.notice = frames;
    };
    const fx = (kind, x, y) => this.effects.push({ kind, x, y, age: 0 });
    const shake = (n) => { S.shake = Math.max(S.shake, n); };
    const breakCombo = () => runner.breakCombo();
    const hurt = () => {
      if (S.inv > 0 || S.phase !== 'boss') return;
      S.inv = 70;
      S.hurt = 1;
      this.ouch = true;
      shake(6);
      runner.loseLife();
      burst(PX + S.cam, P.y - 30, 14, 'crumb', 6);
      if (runner.lives > 0) { play('hurt'); return; }
      S.phase = 'over';
      S.sp = null;
      this.fight.clear(S);
      S.boss.stars = [];
      runner.die();
    };
    const shared = { CAT_H: this.catH, play, dust, burst, note, fx, shake, hurt, mark: () => {} };
    this.hope = createHopeClash({
      ...shared,
      frontGap: () => 84 * this.scale,
      crystalAt: (B) => this.target(B),
      crackNote: (B) => PHASE_NOTES[B.crack], hits: PHASES,
      recordResult: (ok) => { this.weekly.resolveClash(this.attempt, ok); this.attempt = null; this.retry = !ok; },
    });

    this.jumpFx = (kind) => {
      if (kind === 'single') { dust(PLAYER_X + 12 + S.cam, G, 6); play('jump'); }
      else if (kind === 'double') { burst(PLAYER_X + 20 + S.cam, P.y - 10, 8, 'mint', 3); play('double'); }
      if (kind && kind !== 'held' && S.cling) this.fight.shakeCling(S);
    };
    const apex = jumpTop(999).apex;
    this.fight = createBananaFight({
      ...shared, CAT_S, cfg: BOSS_SETUP, getSkin, jumpTop, JUMP_APEX: apex,
      JUMP_REACH_EASY: jumpTop(apex - 6).reach, game: () => floor, renderedHand: false,
      box: () => this.body(), overlap, circHit, breakCombo, jumpFx: this.jumpFx,
      stepFx: (r) => {
        if (r?.justLanded) { dust(PLAYER_X + S.cam, G, 5); play('land'); }
        if (r?.justSlid) { dust(PLAYER_X + S.cam, G, 4); play('slide'); }
      },
      addHope: () => { this.weekly.stars++; },
      toIdle: (B, drop = true) => {
        B.state = 'idle'; B.st = 0; B.fired = 0; B.chuckS = false; B.grab = null; B.hand = null;
        if (!drop) return;
        play('hopeStarDrop');
        const y = this.missedStars ? G - 27 : B.cycle % 2 ? G - 67 : G - 55;
        B.stars.push({ x: W - 130, y, ft: 0, seed: B.cycle * 0.7 });
      },
      stepBossStars: (B, body) => {
        B.stars = B.stars.filter((star) => {
          star.x -= STAR_V;
          const p = hopeFallAt(star.x, star.y, ++star.ft, star.seed);
          if (p.k >= HOPE_FALL.ready && circHit(body, p.x, p.y, 16)) {
            this.weekly.stars++;
            this.missedStars = 0;
            play('hopeStar', this.weekly.stars);
            fx('star', p.x, p.y);
            burst(p.x + S.cam, p.y, 12, 'letter', 5);
            return false;
          }
          if (star.x > -30) return true;
          this.missedStars++;
          return false;
        });
      },
      // ให้บอสออกท่าครบขั้นต่ำของเฟสก่อน และเปิดปะทะตอนกลับมาพัก
      canClash: (B) => B.state === 'idle' && B.cycle >= this.moves && !S.peelFly && this.weekly.canClash,
      rageAt: RAGE_AT,
      hopeStart: () => {
        this.attempt = this.weekly.beginClash();
        if (this.attempt) this.hope.start(S);
      },
      showCard: () => runner.finishWeekly('won'),
      drawLane: drawNightLane,
      helpers: (env) => createThroneTeam({ ...env, particles: runner.particles, lives: () => runner.lives, send: (gang) => this.mood.send(gang) }),
    });
    warmThroneArt();
    warmTeam();
    loadMini().catch(() => { /* ภาพมาไม่ถึง = ลูกสมุนผลักลังมาแทน (throne-team.js) */ });
    loadBananaBoss();
    loadBanana();
  }

  /** เฟสนี้บอสต้องออกกี่ท่าก่อนจะเวียนหัวได้ */
  get moves() { return this.retry ? 1 : MIN_MOVES[this.state.boss.crack] ?? 1; }

  target(B) {
    const [x, y] = BANANA_BOSS_PT.face;
    return [B.x + x * this.scale, G - y * this.scale];
  }

  body() {
    const { P, gx } = this.state;
    const sl = P.sliding;
    const h = sl ? BODY.slideH : BODY.standH;
    return { x: PLAYER_X + 4 + gx + (sl ? BODY.slideOffsetX : 0), y: P.y - h + 4,
      w: (sl ? BODY.slideW : BODY.standW) - 8, h: h - 6 };
  }

  action() {
    const S = this.state;
    if (S.phase !== 'boss' || S.boss.state === 'defeat') return;
    if (S.sp) return this.hope.tap(S);
    if (S.grab) return this.fight.mash(S);
    return this.jumpFx(S.P.jump());
  }

  tapAim() {
    if (this.state.sp?.ph !== 'aim') return false;
    this.hope.tap(this.state);
    return true;
  }

  slide(on) {
    const S = this.state;
    if (!on) return S.P.setSlide(false);
    if (S.phase !== 'boss' || S.sp || S.boss.state === 'defeat') return;
    if (S.grab) return this.fight.mash(S);
    return S.P.setSlide(true);
  }

  update(dt) {
    const S = this.state, game = this.runner, team = this.fight.team, slow = S.phase === 'boss' && !S.sp ? team.slowK : 1;
    if (S.phase === 'boss') team.drift(dt);
    this.accumulator += dt * slow;
    if (slow < 1) this.glide = true;
    else if (this.glide) this.accumulator += Math.min(0.03, Math.ceil(this.accumulator) - this.accumulator);      // เก็บเศษก้าวให้หมดก่อนเลิกเลื่อน ภาพจึงไม่กระตุกกลับ
    while (this.accumulator >= 1 && S.phase === 'boss') {
      this.accumulator--;
      S.f++;
      this.lastY = S.P.y;
      game.tick++;
      S.inv = Math.max(0, S.inv - 1);
      S.hurt = Math.max(0, S.hurt - 0.06);
      S.shake *= 0.86;
      if (game.notice > 0) game.notice--;
      if (game.lifeLost > 0) game.lifeLost--;
      if (S.sp) this.hope.step(S);
      else this.fight.step(S);
      this.mood.step(S.boss, this.ouch);
      this.ouch = false;
      game.camera = S.cam;
      game.particles.update(1);
      this.effects = this.effects.filter(e => ++e.age < 26);
      const music = S.boss.state === 'defeat' ? 'defeat' : S.boss.rage ? 'rage' : 'normal';
      if (music !== this.musicState) {
        this.musicState = music;
        game.syncMusic();
      }
    }
    if (slow === 1 && this.accumulator < 1e-9 || S.phase !== 'boss') this.glide = false;
  }

  drawCat(ctx, skin) {
    if (this.runner.journey?.finale) return this.runner.journey.drawHero(ctx, skin);      // ฉากฉลองหลังชนะ
    const S = this.state;
    const { P, sp, grab, peelFly } = S;
    if (grab) {
      const c = grab.cat;
      if (c && !HOLD_PH.includes(grab.ph)) this.fight.drawGrabCat(ctx, S, c.x, c.feet, c.pose, c.rot, { k: c.k });
      return;
    }
    const lives = this.runner.lives;
    const tired = lives > 0 && lives <= LIVES.lowAt ? ((LIVES.lowAt + 1 - lives) / LIVES.lowAt) * 0.8 : 0;
    const stand = !!sp && sp.ph !== 'rush' && sp.ph !== 'back';
    const dead = S.phase === 'over';
    const speed = dead || stand ? 0 : sp?.ph === 'rush' ? SPEED.run * 2.6 : SPEED.run;
    // ขยับแอนิเมชันอย่างมากหนึ่งครั้งต่อขั้นฟิสิกส์ แม้จอวาดซ้ำหรือกดพัก
    const now = S.f + (this.glide ? this.accumulator : 0), step = now - (this.animAt ?? now - 1);      // โลกช้า = ก้าวเป็นเศษ ขาจึงวิ่งช้าลงแบบลื่น ๆ
    if (step > 1e-6 || !this.pose) {
      this.animAt = now;
      this.pose = stepRunAnim(S.anim, P, { catId: skin.id, outfit: skin.outfit?.id, hurt: S.hurt, dead,
        mood: S.phase === 'win' ? 'happy' : sp?.ph === 'counter' ? 'hurt' : '', tired, gait: 1,
        speed, stand, scale: CAT_S, keep: true, dt: Math.min(1, step) || 1 });
    }
    const x = PX + (sp?.dx || 0) + S.gx;
    drawRunShadow(ctx, x, P.y, CAT_LOOK);
    if (sp?.ph === 'rush') {
      const k = Math.min(1, sp.f / HOPE.rush);
      for (let i = 3; i >= 1; i--) {
        ctx.save();
        ctx.globalAlpha = 0.16 * (4 - i) * k;
        drawCat2Run(ctx, x - i * 26 * k, P.y, CAT_S, skin, S.f, { ...this.pose, parts: null, ribbon: null });
        ctx.restore();
      }
    }
    ctx.save();
    if (S.inv > 0 && Math.floor(S.inv / 5) % 2) ctx.globalAlpha = 0.45;
    if (sp?.ph === 'back') { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    if (!sp) this.fight.team.lean(ctx);
    const face = S.hurt > 0.2 || sp || dead ? null : this.fight.team.face, more = face && { face: { ...mojiSkin(skin).face, ...face } };
    if (peelFly && peelFly.f < PEEL_ROLL) {
      const k = peelFly.f / PEEL_ROLL, lift = Math.sin(k * Math.PI) * this.catH * 0.55;
      drawCat2Run(ctx, x, P.y - lift, CAT_S, skin, S.f, { ...this.pose, spin: k * k * (3 - 2 * k) * 2 * Math.PI, j2k: Math.sin(k * Math.PI) });
    } else drawCat2Run(ctx, x, P.y, CAT_S, skin, S.f, this.pose, more);
    ctx.restore();
  }

  draw(ctx, ...layers) {
    const S = this.state, { P, boss } = S, k = this.glide ? this.accumulator : 0; if (!k) return this.drawAll(ctx, ...layers);
    // ระหว่างโลกช้า: เลื่อนกล้อง ดาว และตัวน้องตามเศษก้าว แล้วคืนค่าจริงหลังวาด (หลักเดียวกับ game.js)
    const { cam } = S, { y } = P, view = this.runner.camera, s = this.runner.renderScale || 1;
    S.cam = this.runner.camera = Math.round((cam + SPEED.run * k) * s) / s; if (Math.abs(y - this.lastY) < 40) P.y = this.lastY + (y - this.lastY) * k; for (const q of boss.stars) q.x -= STAR_V * k;
    try { return this.drawAll(ctx, ...layers); } finally { S.cam = cam; this.runner.camera = view; P.y = y; for (const q of boss.stars) q.x += STAR_V * k; }
  }

  drawAll(ctx, drawBackdrop, drawHUD, drawRoof) {
    const S = this.state, skin = getSkin(), sp = S.sp;
    const quake = S.shake > 0.4; beginEdges(ctx);
    ctx.save();
    if (quake) ctx.translate(Math.sin(S.f * 1.8) * S.shake / 2, Math.cos(S.f * 2.2) * S.shake / 2);
    drawBackdrop();
    this.fight.drawFight(ctx, S);
    this.runner.particles.draw(ctx, S.cam);
    this.drawCat(ctx, skin);
    this.fight.drawFront(ctx, S);
    for (const e of this.effects) {
      if (e.kind === 'star') drawHopeStarBurst(ctx, e.x, e.y, e.age / 26, 14);
      if (e.kind === 'hit') {
        ctx.save();
        ctx.globalAlpha = 1 - e.age / 26; ctx.strokeStyle = '#FFE08A'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(e.x, e.y, 10 + e.age * 1.6, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    if (sp) {
      const catX = PX + sp.dx, t = S.f / 60;
      if (sp.ph === 'rush') drawHopeRush(ctx, sp, { startX: PX, catX, feetY: S.P.y, W, H, t });
      if (sp.ph === 'strike') drawHopeStrike(ctx, sp, { from: [catX, S.P.y - 86], to: this.target(S.boss), t });
      if (sp.ph === 'counter') drawHopeCounter(ctx, sp, { catX, headY: S.P.y - 78, W, H, t });
    }
    if (quake) { markEdge(ctx, 'top'); markEdge(ctx, 'bottom'); }      // iPad จอสั่น: ต่อฉากจากแถวที่เลื่อนตาม ไม่ใช่แถวที่ค้างจากเฟรมก่อน (เดิมแถบขาวแวบใต้พื้นตอนฟันโดน)
    ctx.restore();
    const over = drawRoof?.() || 0;      // iPad: ฉากต่อเหนือขอบบนแล้ว วาดของที่ยื่นขึ้นไปทับอีกชั้น
    if (over > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, -over, W, over); ctx.clip();
      this.fight.drawRoof(ctx, S);
      ctx.restore();
    }

    const cut = sp && HOPE_CUT.includes(sp.ph), away = this.runner.journey?.away || 0;
    ctx.save(); if (away) ctx.translate(0, -away * (180 + coverExt(ctx).top));
    if (sp) ctx.globalAlpha = cut ? 0.15 : 0.6;
    drawHUD();
    this.drawMeter(ctx);
    ctx.restore();
    if (sp) {
      drawHopeLetterbox(ctx, sp, W, H);
      if (cut) drawHopeCut(ctx, sp, { W, H, t: S.f / 60, frame: S.f,
        drawCat: (c, x, y, k, pose, t) => drawCat2(c, x, y, CAT_S * k, skin, t, { k: 1, shape: HOPE_POSE[pose] }) });
      drawHopeFlash(ctx, sp, W, H);
    }
  }

  drawMeter(ctx) {
    const { stars } = this.weekly, { boss, sp } = this.state, won = boss.state === 'defeat';
    const x = W / 2 - 60, y = 30 - coverExt(ctx).top, wait = !won && !sp && stars >= CLASH_COST && boss.cycle < this.moves;
    ctx.save();
    ctx.fillStyle = 'rgba(51,32,58,.88)';
    ctx.beginPath(); ctx.roundRect(x - 139, y - 14, 278, 38, 11); ctx.fill();
    ctx.font = 'bold 13px Mali, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff4dc';
    ctx.textAlign = 'left'; ctx.fillText(wait ? 'ดาวครบแล้ว! รอบอสเผลอ' : `ความหวัง ${stars} ดาว`, x - 126, y + 1);
    // เฟสของบอส: มงกุฎทองหนึ่งอันต่อหนึ่งเฟส โดนแล้วหม่นลง อันที่กำลังสู้อยู่เต้นเบา ๆ
    for (let i = 0; i < PHASES; i++) crown(ctx, x + 51 + i * 18.6, y - 4, i < boss.crack ? 0 : 1, i === boss.crack && !won ? 1 + 0.1 * Math.sin(this.state.f * 0.12) : 0.84);
    for (let i = 0; i < CLASH_COST; i++) {
      ctx.fillStyle = i < stars ? '#ffc359' : '#735c83';
      ctx.beginPath(); ctx.roundRect(x - 126 + i * 51, y + 10, 48, 6, 3); ctx.fill();
    }
    ctx.restore();
  }
}
