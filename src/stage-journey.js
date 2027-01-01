// src/stage-journey.js
// ─────────────────────────────────────────────────────────────
// การวิ่งต่อเนื่องระหว่างด่านของโหมดผจญภัยรายสัปดาห์ (ผู้ใช้ 31 ธ.ค. 2026) — น้องไม่หยุดวิ่ง ไม่มีหน้าสรุปเต็มจอคั่น
//
//   PLAYING → STAGE_CLEAR → AUTO_RUN → STAGE_RESULT → STAGE_TRANSITION → STAGE_INTRO → PLAYING
//   ด่านบอส:  BOSS_BATTLE → BOSS_DEFEATED → VICTORY_SEQUENCE → FINAL_RESULT
//
//   · ทุกอย่างเป็นฟังก์ชันของนาฬิกาเรือนเดียว (trip.t วินาที) เดินด้วย dt ของเกม — กดหยุด = หยุดจริง ไม่มี setTimeout
//   · ค่าปรับอยู่ใน journey-config.js · ภาพ/สี/ข้อความของแต่ละบอสอยู่ในไฟล์ธีม (weekly-journey-banana.js)
//   · ผลของด่านบันทึกครั้งเดียวผ่าน weekly.finish() ตัวเดิม ตัวเลขบนกรอบเป็นแค่ภาพ ไม่บวกอะไรเข้าเกม
//   · ด่านใหม่เริ่มด้วย game.start() ตัวเดิม ตอนที่จอถูกบังมิด แล้วคืนท่าวิ่งของน้องให้ต่อจากเดิม
//
// game.journey = ตัวนี้ (ไม่ตั้ง = เกมทำงานแบบเดิมทุกอย่าง) · จุดเชื่อมใน game.js ค้นคำว่า journey
// ─────────────────────────────────────────────────────────────
import { BODY, CAT_ANIM, FISH_GAP, GROUND_Y, PLAYER_X, SPEED, VIEW } from './config.js';
import { STATE } from './game.js';
import { getSkin } from './skins.js';
import { sfx, setMusicFade } from './audio.js';
import { preloadTrack } from './music.js';
import { stageById } from './stages.js';
import { journeyConfig } from './journey-config.js';
import { adventureSummary, bonusOf, stageRecord, stageStart } from './journey-log.js';
import { loadWall, wallPic } from './render/journey/walls.js';
import { setSoft } from './render/soft-load.js';
import { drawAir, drawBloom, drawMist, makeWipe } from './render/journey/veil.js';
import { BEAT, drawResultCard, drawStageTitle, landAt, sumEnd, warmTitle } from './render/journey/card.js';
import { boardPics, loadBoard } from './render/journey/board-pics.js';
import { drawParty, drawSpirit, drawVictoryCat, runCat, SPIRIT, standCat, warmHero } from './render/journey/hero.js';

export const PHASE = {
  PLAYING: 'PLAYING', CLEAR: 'STAGE_CLEAR', AUTO: 'AUTO_RUN', RESULT: 'STAGE_RESULT', MOVE: 'STAGE_TRANSITION', INTRO: 'STAGE_INTRO',
  BOSS: 'BOSS_BATTLE', DOWN: 'BOSS_DEFEATED', VICTORY: 'VICTORY_SEQUENCE', FINAL: 'FINAL_RESULT', OVER: 'GAME_OVER',
};
const RUN = 60 * SPEED.run, BOSS_IN = 1.5;          // พิกเซลต่อวินาทีตอนวิ่งปกติ · บอสลงมาหลังเริ่มบอกชื่อด่านกี่วินาที
const LEAP = { high: 66, out: 0.44 };               // กระโดดเข้าประตู: สูงแค่ไหน · ตัวเล็กลงเหลือกี่เท่าตอนลับเข้าไป (ยิ่งลึกยิ่งเล็ก)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const part = (t, a, b) => (b > a ? clamp((t - a) / (b - a)) : t >= b ? 1 : 0);

/** ตารางเวลา: เริ่มของแต่ละช่วงเป็นวินาทีสะสม */
function marks(list) { const at = {}; let t = 0; for (const [k, v] of Object.entries(list)) { at[k] = t; t += Math.max(0, v); } at.end = t; return at; }
/** จังหวะย่อยของช่วงประตู: halt = น้องหยุดสนิท (กลางแผ่นดินไหว) · leap = เท้าพ้นพื้น · gone = ลับเข้าไปในแสง */
function gateMarks(at) { const run = at.reveal - at.enter; return Object.assign(at, { halt: mix(at.quake, at.drop, 0.66), leap: at.enter + run * 0.36, gone: at.enter + run * 0.75 }); }

export class StageJourney {
  /**
   * theme = ข้อมูลของบอสสัปดาห์นี้ · config = ค่าที่อยากเปลี่ยนจาก JOURNEY
   * onSave(save) = บันทึกจุดล่าสุด (เรียกครั้งเดียวต่อด่าน) · onFinal(summary) = จบการผจญภัย · onChange() = สถานะเปลี่ยน
   * gateway(i) = ทำก่อนโหลดภาพของด่าน i (หน้าทดลองใช้จำลองเน็ตช้า/ล่ม) · sound = เล่นเสียง
   */
  constructor(game, { theme, config, onSave = () => {}, onFinal = () => {}, onChange = () => {}, gateway = null, sound = (n, ...a) => sfx[n]?.(...a) } = {}) {
    Object.assign(this, { game, theme, cfg: journeyConfig(config), onSave, onFinal, onChange, gateway, sound });
    this.trip = null; this.fin = null; this.load = null; this.arena = null; this.mark = null; this.row = []; this.count = 0;
  }

  // ── สถานะ ─────────────────────────────────────────────────
  get busy() { return !!this.trip; }
  get finale() { return this.fin; }
  get locked() { return !!this.trip || !!this.fin; }
  get phase() {
    const T = this.trip, g = this.game;
    if (this.fin) return this.fin.done ? PHASE.FINAL : PHASE.VICTORY;
    if (g.weekly && g.state === STATE.DEAD) return g.lives > 0 ? null : PHASE.OVER;      // null = เลิกเล่นเอง
    if (!T) return g.weeklyBoss ? (g.weeklyBoss.state.boss.state === 'defeat' ? PHASE.DOWN : PHASE.BOSS) : PHASE.PLAYING;
    const { at, t } = T;
    if (t >= at.intro) return PHASE.INTRO;
    if (T.wipe || T.swapped || T.gate && t >= at.quake) return PHASE.MOVE;
    return t >= at.camera ? PHASE.RESULT : T.landed ? PHASE.AUTO : PHASE.CLEAR;
  }
  changed() { this.onChange(this); }

  // ── ระหว่างเล่นด่านปกติ ────────────────────────────────────
  /** game.start() เรียกทุกครั้งที่เริ่มรอบใหม่ (ไม่ใช่ตอนสลับด่านกลางทาง) */
  begin() { this.cancel(); this.arena = null; this.release(); this.arm(); this.dress(); this.changed(); }
  /** เริ่มนับผลของด่านนี้ */
  arm() { this.mark = stageStart(this.game); this.row = []; this.sown = false; }
  /** ด่านก่อนเข้าปราสาท: ไม่มีประตูให้เห็นมาก่อน (ร่วงลงมาตอนจบด่าน) */
  dress() { const w = this.game.weekly, G = w && this.theme.legs[w.index]?.gate; if (G) G.dress(w.span); }
  lost() { if (this.mark) this.mark.lost++; }

  watch(dt) {
    const g = this.game, w = g.weekly; if (!w || w.stage.boss) return;
    this.stepLoad(dt / 60);
    if (!this.load && w.progress(g.camera + PLAYER_X - w.startX) >= this.cfg.load.at) this.prepare(w.index + 1);
    if (!this.sown && g.camera + VIEW.W + 80 > w.startX + w.stage.end) this.sow();
  }
  /** ปลาแถวสุดท้ายหลังเส้นชัย เรียงเป็นคลื่น */
  sow() {
    const { count, from } = this.cfg.farewell, g = this.game, w = g.weekly; this.sown = true;
    for (let i = 0; i < count; i++) { const f = { x: w.startX + w.stage.end + from + i * FISH_GAP, y: GROUND_Y - 40 - 16 * Math.sin((i / Math.max(1, count - 1)) * Math.PI), r: 11, got: false }; this.row.push(f); g.level.fishes.push(f); }
  }
  /** เก็บปลาแถวสุดท้ายที่ยังเหลือ ผ่านทางเดียวกับการวิ่งชนจริง (เข้าโหล = คะแนน) */
  sweep() { const g = this.game; for (const f of this.row) if (!f.got) g.pickTreats(f.x, f.y, false); this.row = []; }

  // ── ภาพของด่านถัดไป ───────────────────────────────────────
  prepare(i) {
    if (!this.theme.stages[i] || (this.load?.i === i && this.load.state !== 'fail')) return this.load;
    this.load = { i, state: 'busy', tries: 0, left: 0 }; this.fetch(this.load);
    preloadTrack(stageById(this.game.weekly?.stages[i]?.scene)?.track);      // เพลงของด่านถัดไป — มาไม่ทันก็ไม่ต้องรอ
    return this.load;
  }
  async fetch(L) {
    L.state = 'busy'; this.changed(); setSoft(true);      // ผู้เล่นยังวิ่งอยู่ = ทยอยทำทีละชิ้น (soft-load.js)
    try { await this.gateway?.(L.i); await loadBoard(); L.made = await loadStage(this.theme, L.i); if (this.load === L) { L.state = 'ok'; if (this.trip) this.send(); setSoft(true); this.theme.stages[L.i].later?.(); } }
    catch (e) { if (this.load !== L) return; L.error = e; L.tries++; L.state = L.tries <= this.cfg.load.retry ? 'again' : 'fail'; L.left = this.cfg.load.wait; }
    if (this.load === L) this.changed();
  }
  stepLoad(s) { const L = this.load; if (L?.state === 'again' && (L.left -= s) <= 0) this.fetch(L); }
  /** ปุ่ม "ลองใหม่" */
  retry() { const L = this.load; if (L?.state === 'fail') { L.tries = 0; this.fetch(L); } }
  get ready() { return this.load?.state === 'ok'; }
  /** ส่งภาพของด่านใหม่เข้าการ์ดจอทีละผืนระหว่างที่ฉากเก่ายังวิ่งอยู่ (วาดจุดจาง ๆ ที่มุมจอ) สลับฉากแล้วจะได้ไม่สะดุด */
  async send() {
    const L = this.load; if (!L || L.sent != null) return; L.sent = false; L.age = 0; const S = this.theme.stages[L.i], G = this.theme.legs[L.i - 1], had = this.theme.stages[L.i - 1].arts;
    const list = [...boardPics(), wallPic('strays'), wallPic(G.wall), ...S.arts.filter((k) => !had.includes(k)).flatMap((k) => this.theme.arts[k].pics?.() || []), ...L.made].filter((im) => im && (im.naturalWidth || im.width));
    for (const im of list) { await im.decode?.().catch(() => {}); if (this.load !== L) return; await new Promise((ok) => { L.pic = { im, ok }; }); }
    L.sent = true;
  }
  /** พร้อมสลับจริง: ภาพมาครบและส่งเข้าการ์ดจอแล้ว (รอไม่เกิน cfg.load.send วินาที) */
  get primed() { const L = this.load; return this.ready && (L.sent || L.age > this.cfg.load.send); }
  /** ภาพของด่านแรกที่จะเล่น (ก่อนกดเริ่ม) */
  async open(i) { setSoft(false); try { await this.gateway?.(i); await Promise.all([loadStage(this.theme, i, false), loadBoard()]); this.theme.warm?.(); warmHero(getSkin()); } finally { setSoft(true); } }
  /** ทิ้งภาพฉากที่ด่านนี้และด่านถัดไปไม่ใช้แล้ว */
  release() {
    const i = this.game.weekly.index, S = this.theme.stages, keep = new Set([...S[i].arts, ...(S[i + 1]?.arts || [])]);
    for (const k in this.theme.arts) if (!keep.has(k)) this.theme.arts[k].drop();
  }

  // ── ผ่านเส้นชัย ────────────────────────────────────────────
  clear(cx, cy) {
    if (this.trip || this.fin) return; const g = this.game, w = g.weekly, leg = this.theme.legs[w.index]; if (!leg) return;
    g.fish?.rest(); g.player.setSlide(false); g.invuln = 0; g.notice = 0;
    g.particles.burst(cx, cy, 26, 'letter', 7); g.particles.burst(cx, cy, 18, 'mint', 6); this.sound('levelUp');
    const gate = leg.gate || null, at = gate ? gateMarks(marks(this.cfg.boss)) : marks(this.cfg.time);
    this.trip = {
      i: w.index, entry: w.entry, leg, gate, at, t: 0, real: 0, run: 0, wait: 0, landed: false, swapped: false, since: 0, skip: false, wipe: null, env: 0, rec: null, tick: g.tick,
      name: w.stage.name, next: this.theme.stages[w.index + 1], nextName: w.stages[w.index + 1].name, card: 0, fade: 1, done: {}, v: SPEED.run, x0: 0,
    };
    this.prepare(w.index + 1); if (this.ready) this.send(); this.changed();
  }

  // ── เส้นโค้งทั้งหมด (ขึ้นกับนาฬิกาอย่างเดียว) ─────────────────
  paceAt(t) {
    const { at, gate } = this.trip, jog = this.cfg.speed.jog;
    if (t < at.camera) return mix(1, jog, ease(part(t, 0, at.camera)));
    if (gate) return t < at.reveal ? jog * (1 - ease(part(t, at.quake + 0.15, at.halt))) : mix(0.3, 1, ease(part(t, at.reveal + 0.1, at.reveal + 1)));      // ออกมาอีกฝั่ง: ฉากค่อย ๆ เร่ง ให้เห็นน้องลอยพ้นประตูก่อน
    return t < at.intro ? jog : mix(jog, 1, ease(part(t, at.intro, at.end - 0.25)));
  }
  oxAt(t) {
    const { at, gate, swapped, x0 } = this.trip, { at: c, side, lead } = this.cfg.cat, mid = VIEW.W * c - PLAYER_X - BODY.standW / 2, left = VIEW.W * side - PLAYER_X - BODY.standW / 2;      // left = ข้างกรอบผล · mid = กลางจอ (หน้าประตูปราสาท)
    if (gate && swapped) return x0 * (1 - ease(part(t, at.reveal, at.intro + 0.4)));
    if (gate && t >= at.dust) {      // แรงกระแทกดันถอยหลัง → ถอยอีกก้าวตอนตั้งท่า → พุ่งไปถีบตัวหน้าประตู → ลอยเข้ากลางช่องประตู
      const door = gate.spot().x - PLAYER_X - BODY.standW / 2, off = door - 118, back = mid - 36 * (1 - (1 - part(t, at.dust, at.dust + 0.42)) ** 2) - 16 * ease(part(t, at.enter - 0.4, at.enter - 0.05));
      return t < at.leap ? mix(back, off, part(t, at.enter, at.leap) ** 1.7) : mix(off, door, 1 - (1 - part(t, at.leap, at.gone)) ** 2.2);
    }
    const k = ease(part(t, at.camera - lead, at.count + lead)); return gate ? mix(left * k, mid, ease(part(t, at.out, at.quake - 0.1))) : left * k * (1 - ease(part(t, at.out, at.end - 0.15)));
  }
  zoomAt(t) {
    const { at, gate, swapped } = this.trip, z = this.cfg.camera.zoom, k = ease(part(t, at.camera - 0.2, at.count + 0.2));
    if (gate) return swapped ? 1 : t < at.out ? mix(1, z, k) : t < at.quake ? mix(z, 1, ease(part(t, at.out, at.quake - 0.1))) : 1 + 0.045 * ease(part(t, at.quake, at.quake + 0.5)) + (t >= at.dust ? 0.035 * Math.exp(-(t - at.dust) * 5) : 0) + (this.cfg.camera.push - 1.045) * (0.2 * ease(part(t, at.open, at.ready)) + 0.8 * ease(part(t, at.enter, at.gone)));
    return mix(1, z, k * (1 - ease(part(t, at.out, at.intro + 1.1))));
  }
  get pace() { return this.trip ? this.paceAt(this.trip.t) : 1; }
  get zoom() { return this.trip ? this.zoomAt(this.trip.t) : 1; }
  /** จุดที่ซูมเข้าหา (ใช้ตอนซูมเข้าประตูเท่านั้น — ซูมออกยึดมุมซ้ายล่างเสมอ ดู render/lens.js) */
  get focus() { const G = this.trip?.gate; return G ? { x: G.spot().x - 60, y: GROUND_Y } : { x: 0, y: VIEW.H }; }
  /** ภาพสั่นตอนแผ่นดินไหวกับตอนประตูกระแทก [x, y] (ขึ้นกับนาฬิกา หยุดเกม = นิ่ง) */
  get jolt() {
    const T = this.trip; if (!T?.gate || T.swapped) return null; const { at, t } = T; if (t < at.quake || t > at.open + 0.6) return null;
    const a = t < at.dust ? 3.4 * ease(part(t, at.quake, at.quake + 0.9)) : 9 * Math.exp(-(t - at.dust) * 4.6); return a < 0.05 ? null : [a * 0.55 * Math.sin(t * 71), a * 0.7 * Math.abs(Math.sin(t * 47 + 1))];      // แนวตั้งขยับลงอย่างเดียว ขอบล่างของพื้นจะไม่เปิดเป็นช่อง
  }
  /** น้องลับเข้าไปในประตูแล้ว / กำลังเข้าไป (ตัวเล็กลง) */
  get catGone() { const T = this.trip; return !!T?.gate && !T.swapped && T.t >= T.at.gone; }
  get catDeep() { const T = this.trip; return !!T?.gate && !T.swapped && T.t >= T.at.leap; }
  /** แถบบนเลื่อนหลบ 0..1 */
  get away() {
    const T = this.trip; if (this.fin) return ease(part(this.fin.t, 0, 0.7)); if (!T) return 0; const { at, t } = T;
    return ease(part(t, at.camera - 0.1, at.camera + 0.6)) * (1 - ease(part(t, at.end - 1.1, at.end - 0.25)));
  }
  /** ตัวโตจากกระป๋อง: หดเป็นปกติระหว่างเดินทาง แล้วโตคืนตอนเล่นต่อ (เวลาไม่ลด) */
  get bigK() { const T = this.trip; return T ? Math.max(1 - ease(part(T.t, 0, T.at.camera)), ease(part(T.t, T.at.end - 0.8, T.at.end))) : 1; }
  /** ระยะที่กล้องจะวิ่งจากตอนนี้จนถึงเวลา to (คิดการรอแนวใบไม้ผ่านจบด้วย) */
  ahead(to) {
    const T = this.trip, h = 1 / 60, rate = T.skip && T.swapped ? this.cfg.skip.intro : 1; let d = 0, t = T.t, left = T.wipe ? T.wipe.left : 0;
    for (let n = 0; t < to - 1e-6 && n < 6000; n++) { const hold = left > 0; left -= h; t = Math.min(hold && !T.gate ? Math.max(t, T.at.out) : to, t + h * (hold ? 1 : rate)); d += this.paceAt(t) * SPEED.run; }
    return d;
  }

  // ── หนึ่งเฟรมของการเดินทาง ─────────────────────────────────
  step(dt) {
    const T = this.trip; if (!T) return; const g = this.game, s = Math.min(0.1, dt / 60), { at } = T, P = g.player;
    this.stepLoad(s); T.real += s; if (this.load?.sent === false) this.load.age += s;
    if (!T.landed && P.onGround) { T.landed = true; this.changed(); }
    // นาฬิกา: เดินไปได้ไม่เกินจุดที่ต้องรอ (ภาพด่านใหม่ยังไม่มา / แนวใบไม้ยังผ่านไม่จบ)
    const was = T.t, stop = T.gate ? (T.swapped ? Infinity : this.ready ? at.reveal : at.open) : T.swapped && !T.wipe ? Infinity : at.out;
    T.t = Math.min(Math.max(stop, was), T.t + s * (T.skip && T.swapped && !T.wipe ? this.cfg.skip.intro : 1));
    T.wait = !this.ready && (T.t >= stop || T.skip) ? T.wait + s : 0;
    if (T.wait && this.load && !this.load.fast) { this.load.fast = true; setSoft(true, true); }      // ถึงจุดที่ต้องรอแล้ว = เร่งทำให้เสร็จ
    const on = (k, m) => { if (T.done[k] || T.t < m) return false; T.done[k] = true; return true; };

    this.stepRow(); this.move(s, dt);
    if (T.skip) T.fade = Math.max(0, T.fade - s / 0.28);
    T.card = T.t >= at.camera ? T.card + s : 0;
    if (on('card', at.camera)) { this.sound('swish'); this.sound('summary'); this.changed(); }
    if (on('rec', at.count)) this.record();
    if (!T.skip) this.stepCount(on);
    if (on('out', at.out) && !T.skip) this.sound('swish');
    // ฉากเปลี่ยน
    T.env = T.swapped ? Math.max(0, T.env - s / 1.8) : T.gate && T.t >= at.out ? Math.max(0.4, T.env - s / 2) : T.t >= at.count - 0.3 || T.skip ? Math.min(1, T.env + s / 1.3) : T.env;      // ช่วงประตู: คลายสีทาบลง ให้เห็นฉากชัด
    if (T.swapped) T.since += s;
    if (T.gate) this.stepGate(on, s); else if (!T.wipe && !T.swapped && this.primed && (T.skip || T.t >= at.count + this.cfg.wipe.at * (at.hold - at.count))) this.sweepBy(T.skip, () => this.swap());
    if (T.wipe) this.stepWipe(s);
    if (on('intro', at.intro)) { this.sound('sweetShimmer'); this.changed(); }
    this.stepMusic();
    if (T.t >= at.end && T.swapped && !T.wipe && (!T.gate || g.weeklyBoss)) this.finish();
  }
  /** ปลาแถวสุดท้ายไหลเข้าหาตัวน้อง จะได้ไม่พลาดตอนลอยข้ามเส้นชัย */
  stepRow() {
    const g = this.game, b = g.player.box, x = b.x + g.camera + b.w / 2, y = b.y + b.h / 2;
    for (const f of this.row) if (!f.got && f.x - x < 90) { f.y += (y - f.y) * 0.3; if (f.x < x) f.x = x; }
  }
  /** ตัวน้องเลื่อนในจอ + จังหวะขาตามระยะที่วิ่งจริง */
  move(s, dt) {
    const T = this.trip, P = this.game.player, was = P.ox, pace = this.paceAt(T.t); P.ox = this.oxAt(T.t); if (this.catDeep) this.fly(dt);
    if (!this.game.weeklyBoss) P.runPhase += (P.ox - was) * CAT_ANIM.phaseK;
    T.run += pace * SPEED.run * dt; T.v += (Math.max(0, pace * SPEED.run + (P.ox - was) / Math.max(0.2, dt)) - T.v) * Math.min(1, 0.25 * dt);
  }
  /** ลอยเข้าช่องประตู: ความสูงตามนาฬิกา ท่ากระโดดอ่านจากค่าเดียวกับตอนเล่น */
  fly(dt) {
    const { at, t, gate } = this.trip, P = this.game.player, u = part(t, at.leap, at.gone), y = GROUND_Y - 4 * LEAP.high * u * (1 - u) - gate.step * u, was = P.y;
    if (P.onGround) { P.jumps = 1; P.vy = -9; } else P.vy = (y - was) / Math.max(0.2, dt); P.y = Math.min(y, GROUND_Y - 0.5); P.onGround = false;
  }
  /** บันทึกผลของด่าน — ครั้งเดียว ก่อนเริ่มด่านใหม่ */
  record() {
    const T = this.trip, g = this.game, w = g.weekly; if (T.rec || w.outcome) return;
    this.sweep(); T.rec = stageRecord(g, this.mark, T.tick); g.score = w.score + T.rec.score;
    w.finish('cleared', { lives: g.lives, score: g.score, fish: g.fish?.count || 0, record: T.rec }); this.onSave(w.save); this.changed();
  }
  /** เวลาที่รายการหนึ่งเริ่มขึ้น */
  itemAt(k) { const { at } = this.trip; return at.count + this.cfg.items[k] * (at.hold - at.count); }
  /** เสียงของแต่ละรายการบนกรอบ — จังหวะย่อยชุดเดียวกับภาพ (BEAT ใน card.js) */
  stepCount(on) {
    const T = this.trip, r = T.rec; if (on('land', T.at.camera + 0.42)) this.sound('boardDrop');
    if (!r) return; const sum = this.itemAt('total');
    if (on('nFish', this.itemAt('fish') + 0.1)) this.sound('boardPop'); if (on('nFish2', this.itemAt('fish') + 0.95) && r.fish) this.sound('tally');
    for (let i = 0; i < Math.min(r.stars, r.starsTotal); i++) if (on('star' + i, this.itemAt('stars') + 0.3 + BEAT.star * i)) this.sound('hopeStar', i + 2);
    if (on('nHeart', this.itemAt('hearts') + 0.15)) this.sound('heartLand');
    for (const [k, ok] of [['mini', r.mini?.won], ['foe', r.foe?.beat]]) if (on('n' + k, this.itemAt(k) + BEAT.mark + 0.3)) this.sound(ok ? 'sweetBell' : 'boardPop');
    if (on('nTotal', sum)) this.sound('sweetShimmer');
    for (let i = 0, n = bonusOf(r).length; i < n; i++) if (on('plus' + i, sum + landAt(i))) this.sound('tally');
    if (on('nEnd', sum + sumEnd(r))) this.sound('missionDone');
  }

  // ── แนวใบไม้บังจอ ──────────────────────────────────────────
  sweepBy(fast, cut) {
    const T = this.trip, W = this.cfg.wipe; T.wipe = makeWipe(T.leg, { speed: fast ? this.cfg.skip.wipe : W.speed, lead: fast ? 160 : W.lead, seed: T.i + 1 }); T.wipe.cut = cut;
    for (const n of T.leg.sound || []) this.sound(n); this.changed();
  }
  stepWipe(s) {
    const T = this.trip, w = T.wipe; w.step(s);
    if (w.cut && w.covered) { const cut = w.cut; w.cut = null; cut(); }      // จอถูกบังมิดแล้ว = สลับฉากได้ (เฟรมนี้แนวจะค้างอยู่ตรงที่บังมิดเสมอ)
    if (w.done && T === this.trip) { T.wipe = null; this.changed(); }
  }

  /** สลับเข้าด่านใหม่ — เรียกเฉพาะตอนจอถูกบังมิด */
  swap() {
    const T = this.trip, g = this.game, P = g.player, week = g.weekly.week, save = g.weekly.save, keep = {}, buff = {};
    for (const k of ['runPhase', 'ox', 'y', 'vy', 'onGround', 'squash', 'tailLag', 'tilt', 'gaitK', 'jumps']) if (k in P) keep[k] = P[k];
    for (const k of ['boost', 'big', 'bigGrow', 'magnet', 'shielded', 'stepAcc', 'glide', 'renderScale']) buff[k] = g[k];
    const anim = g.runAnim;
    g.handoff = true; setSoft(true);      // ของที่ด่านใหม่สั่งเตรียมตอนเริ่ม (เช่นภาพบอสของแท่นบูชา) ให้ทยอยทำ ไม่อบรวดเดียวตอนจอถูกบัง
    try { g.start(week, null, save); } finally { g.handoff = false; }
    Object.assign(P, keep); Object.assign(g, buff, { runAnim: anim, runAnimTick: null, notice: 0 });
    T.swapped = true; T.since = 0; g.lastY = P.y;
    if (T.skip) T.t = T.at.intro;
    if (T.gate) {
      this.arena = { mood: this.theme.arena() }; g.weekly.span = { from: 1e9, mood: this.arena.mood };
      T.x0 = T.skip ? 0 : T.gate.exit - PLAYER_X - BODY.standW / 2; T.t = Math.max(T.t, T.at.reveal); P.ox = this.oxAt(T.t);
      if (!T.skip) { P.y = GROUND_Y - 46; P.vy = -11; P.onGround = false; P.jumps = 1; g.lastY = P.y; }      // กระโดดออกมาจากประตูอีกฝั่ง แล้วตกลงพื้นเองตามแรงโน้มถ่วง
    } else { P.ox = this.oxAt(T.t); this.lay(); }
    this.load = null; this.arm(); this.changed();
  }
  /** ปูด่านใหม่ให้ของชิ้นแรกมาถึงหลังคืนการควบคุมแล้วตามเวลาที่ตั้งไว้ */
  lay() {
    const T = this.trip, g = this.game, w = g.weekly, L = g.level, route = w.route;
    g.camera = 0; L.restartAt(900, route, g.stage.theme, false); let first = Infinity;
    for (let c = 0; first === Infinity && c < 9000; c += 700) { L.ensureAhead(c); for (const o of [...L.obstacles, ...L.pits, ...L.hazards, ...L.fallers]) first = Math.min(first, o.x); }
    const d = this.ahead(T.at.end), body = d + PLAYER_X + BODY.standW, lead = first === Infinity ? 0 : first - 900, x = Math.round(Math.max(VIEW.W + 40, body - Math.max(0, lead - 300), body + this.cfg.safe.after * RUN - lead));      // หัวด่านเริ่มก่อนคืนการควบคุมได้ (มีแต่ปลา) แต่ต้องพ้นจอไปก่อน
    L.restartAt(x, route, g.stage.theme, false); w.place(x); L.ensureAhead(0); if (g.fish) g.fish.plan = w.fishPlan(); this.dress();
    T.clearFor = (x + lead - body) / RUN;
  }

  // ── เข้าปราสาท ─────────────────────────────────────────────
  stepGate(on, s) {
    const T = this.trip, { at, gate } = T, g = this.game;
    if (!T.swapped) {
      if (on('quake', at.quake)) this.sound('gateQuake');
      if (on('huh', at.halt + 0.05)) this.sound('huh');
      if (on('fall', at.drop)) this.sound('gateFall');
      if (on('slam', at.dust)) { this.sound('gateSlam'); this.sound('startle'); }
      if (on('creak', at.open + 0.1)) this.sound('stumpCreak');
      if (on('laugh', at.open + 1)) this.sound('bananaChuckle');
      if (on('spirit', at.ready + SPIRIT.pop)) { this.sound('trill'); this.sound('mobAlert'); }
      SPIRIT.stomp.forEach((s, i) => { if (on('stomp' + i, at.ready + s + 0.17)) this.sound('land'); });
      if (on('go', at.enter)) this.sound('dash'); if (on('leap', at.leap)) this.sound('jump'); if (on('gulp', at.gone - 0.12)) this.sound('sweetShimmer');
      if (T.skip && !T.wipe && this.ready) this.glow(0.4, 0.55);
      else if (!T.wipe && this.ready && T.t >= at.reveal - this.cfg.bloom.in) this.glow(this.cfg.bloom.in, this.cfg.bloom.out);
    } else {
      this.arena?.mood.step({ crack: 0, state: 'enter', st: 0 });
      if (!g.weeklyBoss && T.t >= at.intro + BOSS_IN && g.player.onGround) this.callBoss();
    }
  }
  /** แสงม่วงจากช่องประตูขยายจนเต็มจอ แล้วจางหายในลานบัลลังก์ */
  glow(a, b) {
    const T = this.trip, w = T.wipe = { bloom: true, t: 0, get left() { return Math.max(0, a + b - this.t); }, step(s) { this.t = w.cut ? Math.min(a, this.t + s) : this.t + s; }, get covered() { return this.t >= a; }, get done() { return this.t >= a + b; }, get k() { return this.t <= a ? this.t / a : 1 - (this.t - a) / b; } };
    w.cut = T.swapped ? () => { T.t = Math.max(T.t, T.at.intro); this.game.player.ox = this.oxAt(T.t); } : () => this.swap(); this.changed();
  }
  callBoss() {
    const g = this.game, P = g.player, phase = P.runPhase; g.camera += g.speed * g.stepAcc; g.stepAcc = 0; g.glide = false;
    g.weeklyBoss = this.theme.createBoss(g); P.runPhase = phase; g.weeklyBoss.state.inv = 0; g.syncMusic(); this.trip.boss = 0; this.changed();
  }

  stepMusic() {
    const T = this.trip, { at, t } = T, low = this.cfg.music.low;
    if (T.gate) { if (T.boss == null) return setMusicFade(T.swapped ? 0 : mix(1, low, ease(part(t, 0, at.count))) * (1 - ease(part(t, at.quake, at.drop)))); return setMusicFade(ease(part(t, at.intro + BOSS_IN, at.end))); }
    const dip = T.swapped ? part(T.since, 0.1, 1) : T.wipe ? 1 - T.wipe.k : 1;
    setMusicFade(mix(1, low, ease(part(t, 0, at.count))) * dip * (1 - ease(part(t, at.intro, at.end))) + ease(part(t, at.intro, at.end)));
  }

  // ── ปุ่มระหว่างเดินทาง ──────────────────────────────────────
  /** ช่วงที่มีปุ่ม "เล่นด่านนี้ใหม่" กับ "หยุดเล่น" ใต้กรอบผล: ตั้งแต่บันทึกผลแล้ว จนกรอบผลลอยหายไป (รอโหลดอยู่ = มีให้กดตลอด) */
  get canChoose() { const T = this.trip; return !!T?.rec && !T.skip && (T.t < T.at.out + 0.35 || !!this.waiting); }
  /** เล่นด่านที่เพิ่งผ่านใหม่: ถอยเซฟกลับไปเท่าตอนเริ่มด่านนั้น แล้วคืนเซฟให้คนเรียกเอาไปเริ่ม (game.start) */
  replay() { const e = this.canChoose ? this.trip.entry : null; if (e) { this.cancel(); this.onSave(e); this.changed(); } return e; }
  /** ข้ามไปด่านใหม่ (ปุ่มถอดออกแล้วตามผู้ใช้ 31 ธ.ค. เพราะช่วงนี้ไม่นาน): บันทึกผลครบก่อนเสมอ แล้วพาเข้าด่านใหม่ใต้แนวใบไม้ · ไม่ข้ามการรอภาพของด่านใหม่ */
  skip() {
    if (this.fin && !this.fin.done) { this.fin.t = Math.max(this.fin.t, this.finEnd); return true; }
    const T = this.trip; if (!T || T.skip) return false; T.skip = true; this.sound('swish'); this.record(); T.done.rec = true;
    if (T.swapped && T.t < T.at.intro) {
      if (T.gate) { if (!T.wipe) this.glow(0.4, 0.55); }
      else if (T.wipe) T.wipe.rush(this.cfg.skip.wipe); else this.sweepBy(true, () => { T.t = T.at.intro; this.game.player.ox = this.oxAt(T.t); this.lay(); });
    } else if (T.wipe && !T.swapped) T.wipe.rush?.(this.cfg.skip.wipe);
    this.changed(); return true;
  }
  /** ข้อความรอโหลดสำหรับปุ่ม/ป้ายบนจอ: null | 'busy' | 'fail' */
  get waiting() { const T = this.trip; return !T || !T.wait ? null : this.load?.state === 'fail' ? 'fail' : T.wait > this.cfg.load.slow ? 'busy' : null; }

  finish() {
    const g = this.game; this.trip.gate?.drop(); this.trip = null; g.player.ox = 0; this.count++; setMusicFade(1);
    this.mark.tick = g.tick; this.release(); this.changed();      // ฉากเก่าทิ้งตรงนี้ เผื่อระหว่างทางกด "เล่นด่านนี้ใหม่"
  }
  /** ออกกลางทาง — คืน true = ผลของด่านที่เพิ่งผ่านถูกบันทึกแล้ว */
  leave() { const T = this.trip; if (T && !T.rec) this.record(); const kept = !!this.game.weekly?.outcome; this.cancel(); setSoft(false); return kept; }
  /** เลิกโหมดนี้ (กลับหน้าแรก / ไปวิ่งแบบอื่น) */
  close() { this.cancel(); this.arena = null; setSoft(false); }
  cancel() { this.trip = null; this.fin = null; this.load = null; if (this.game.player) this.game.player.ox = 0; setMusicFade(1); }

  // ── ชนะบอส ────────────────────────────────────────────────
  /** finishWeekly('won') เรียก — คืน true = รับช่วงต่อแล้ว */
  win() {
    const g = this.game, w = g.weekly; if (this.fin) return true; const rec = stageRecord(g, this.mark, g.tick);
    if (!w.finish('won', { lives: g.lives, score: w.score + rec.score, record: rec })) return true;
    this.onSave(w.save); this.fin = { t: 0, rec, dx: 0, done: false, acc: 0, did: {}, summary: adventureSummary(w.save, w.week) }; g.syncMusic(); this.changed(); return true;
  }
  get finEnd() { const F = this.cfg.final; return F.slow + F.cheer; }
  stepFinale(dt) {
    const F = this.fin, g = this.game, B = g.weeklyBoss, S = B.state, s = Math.min(0.1, dt / 60), slow = this.cfg.final.slow; F.t += s;
    const v = SPEED.run * (1 - ease(part(F.t, 0, slow))), dx = 150 * ease(part(F.t, 0, slow + 0.4)), go = dx - F.dx; F.dx = dx; F.v = v + go / Math.max(0.2, dt);
    S.cam += v * dt; g.camera = S.cam; g.tick += dt; S.f += dt; S.boss.st += s; S.shake *= 0.86; g.player.runPhase += (v * dt + go) * CAT_ANIM.phaseK;
    for (F.acc += dt; F.acc >= 1; F.acc--) B.mood.step(S.boss);
    g.particles.update(dt); if (g.notice > 0) g.notice -= dt;
    const on = (k, t) => { if (F.did[k] || F.t < t) return false; F.did[k] = true; return true; };
    if (on('cheer', slow + 0.2)) this.sound('cheer'); if (on('meow', slow + 0.9)) this.sound('trill'); if (on('shine', slow + 1.4)) this.sound('sweetShimmer'); if (on('mew', slow + 2.3)) this.sound('chirp');
    if (!F.done && F.t >= this.finEnd) { F.done = true; this.sound('summary'); this.changed(); this.onFinal(F.summary); }
  }

  // ── วาด ───────────────────────────────────────────────────
  get catMood() { return this.trip?.gate && this.trip.t >= this.trip.at.quake && !this.trip.swapped ? '' : 'happy'; }
  catOpt(skin) {
    const T = this.trip, { at, t, gate } = T;
    if (gate && !T.swapped && t >= at.quake + 0.2) {
      if (t < at.halt) return runCat(skin, { speed: T.v, face: 'shock' });
      if (t < at.dust) return standCat(skin, { act: 'quake', t: t - at.halt });
      if (t < at.dust + 0.95) return standCat(skin, { act: 'bang', t: t - at.dust });
      if (t < at.ready) return standCat(skin, { act: 'look', t: t - at.dust });
      if (t < at.enter) return standCat(skin, { act: 'spirit', t: t - at.ready, k: ease(part(t, at.enter - 0.4, at.enter - 0.08)) });
      const u = part(t, at.leap, at.gone); return { ...runCat(skin, { speed: T.v, face: 'brave' }), size: mix(1, LEAP.out, ease(part(u, 0.28, 1))), shade: 1 - part(u, 0.1, 0.5), clip: u > 0.54 ? gate.clip : null };
    }
    if (gate && T.swapped) return { ...runCat(skin, { speed: T.v, face: 'brave' }), size: mix(0.6, 1, ease(part(t, at.reveal, at.reveal + 0.5))) };
    return runCat(skin, { speed: T.v, face: t > at.camera && t < at.intro ? 'glad' : null });
  }
  drawBehind(ctx) {
    const T = this.trip, g = this.game; if (!T) return;
    if (T.leg.mist && T.env > 0) drawMist(ctx, T.leg.mist, T.env, g.camera, g.tick);
    if (T.gate) { if (T.swapped && T.x0) T.gate.after(ctx, T.gate.exit - g.camera, g.tick, T.t - T.at.reveal); else if (!T.swapped) this.drawFall(ctx); }
  }
  /** แผ่นดินไหว + ประตูร่วงจากฟ้า (หลังตัวน้อง) */
  drawFall(ctx) {
    const { at, t, gate } = this.trip; if (t < at.quake) return; const p = part(t, at.drop, at.dust), k = t < at.dust ? ease(part(t, at.quake, at.quake + 0.7)) : Math.exp(-(t - at.dust) * 3);
    if (k > 0.02) gate.ground(ctx, { k, t: t - at.quake });
    gate.draw(ctx, { fall: 1 - p * p, near: t < at.dust ? 0.25 * ease(part(t, at.halt - 0.2, at.drop)) + 0.75 * p * p : 1, hit: t - at.dust, open: ease(part(t, at.open + 0.15, at.ready - 0.1)) * 0.98, tick: this.game.tick });
    if (t >= at.ready) drawSpirit(ctx, this.catX, GROUND_Y, t - at.ready, 1 - part(t, at.enter, at.enter + 0.3), true);
  }
  get catX() { return PLAYER_X + this.game.player.ox + BODY.standW / 2; }
  /** ส่วนของประตูที่อยู่เหนือขอบบนฉาก (จอ iPad) */
  drawRoof(ctx) { const T = this.trip; if (T?.gate && !T.swapped && T.t >= T.at.drop && T.t < T.at.dust + 0.1) { ctx.save(); const j = this.jolt; if (j) ctx.translate(...j); this.drawFall(ctx); ctx.restore(); } }
  /** ของที่อยู่หน้าตัวน้อง: ฝุ่น เศษหิน แสงที่กลืนตัวน้องตอนเข้าประตู */
  drawFront(ctx) {
    const T = this.trip; if (!T?.gate || T.t < T.at.dust) return; const { at, t, gate } = T;
    if (T.swapped) { if (T.x0) gate.out(ctx, gate.exit - this.game.camera, t - at.reveal); return; }
    if (t >= at.ready && t < at.enter + 0.3) drawSpirit(ctx, this.catX, GROUND_Y, t - at.ready, 1 - part(t, at.enter, at.enter + 0.3), false);
    gate.front(ctx, { hit: t - at.dust, gulp: part(t, mix(at.leap, at.gone, 0.5), at.gone), plunge: t - mix(at.leap, at.gone, 0.52), open: ease(part(t, at.open + 0.5, at.ready)), tick: this.game.tick });
  }
  /** จุดบนฉากไปอยู่ตรงไหนของจอเมื่อผ่านเลนส์ */
  through(x, y) { const z = this.zoom, f = z < 1 ? { x: 0, y: VIEW.H } : this.focus; return [f.x + (x - f.x) * z, f.y + (y - f.y) * z]; }
  drawOver(ctx) {
    const T = this.trip, g = this.game, F = this.fin;
    if (F) return drawParty(ctx, F.t - 0.2, this.theme.victory, F.done ? 0 : ease(part(F.t, this.cfg.final.slow, this.cfg.final.slow + 0.5)) * (1 - ease(part(F.t, this.finEnd - 0.35, this.finEnd))));
    if (!T) return; const { at, t, leg } = T, pic = this.load?.pic;
    if (pic) { this.load.pic = null; const { im, ok } = pic, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (iw) { ctx.save(); ctx.globalAlpha = 0.004; ctx.drawImage(im, iw / 2, ih / 2, 8, 8, 0, VIEW.H - 4, 4, 4); ctx.restore(); } ok(); }
    if (T.env > 0) drawAir(ctx, leg, T.env, T.real);
    if (T.wipe) { if (T.wipe.bloom) { const G = T.gate, [x, y] = T.swapped ? [T.gate.exit - g.camera, GROUND_Y - 90] : this.through(...G.door()); (G.veil || drawBloom)(ctx, x, y, T.wipe.k, T.swapped, t); } else T.wipe.draw(ctx); }
    if (T.card > 0 && t < at.intro && T.fade > 0) drawResultCard(ctx, { index: T.i, title: `สรุปผลด่านที่ ${T.i + 1}`, name: T.name, rec: T.rec, since: (k) => T.t - this.itemAt(k), lives: g.lives, skin: g.fish?.fishSkin, sec: T.card, out: Math.max(part(t, at.out, at.out + 0.7), 1 - T.fade), t: T.real });
    const title = T.t >= at.count && { no: `ด่านที่ ${T.i + 2}`, name: T.nextName, text: T.next.text, boss: !!T.gate }; if (title && !T.named) { T.named = true; warmTitle(ctx, title); }
    if (T.swapped && t >= at.intro) drawStageTitle(ctx, { ...title, k: part(t, at.intro + 0.05, at.intro + 0.6), out: T.gate ? part(t, at.intro + BOSS_IN - 0.15, at.intro + BOSS_IN + 0.25) : part(t, at.end - 0.5, at.end - 0.05), t: T.real });
  }
  /** น้องในฉากฉลองหลังชนะบอส (สนามบอสเรียกแทนตัววิ่ง) */
  drawHero(ctx, skin) { const g = this.game, F = this.fin; drawVictoryCat(ctx, skin, { x: PLAYER_X + BODY.standW / 2 + F.dx, y: GROUND_Y, t: F.t - this.cfg.final.slow - 0.35, v: F.v, player: g.player, anim: g.weeklyBoss.state.anim, tick: g.tick, catS: g.catScale }); }
}

/** โหลดทุกอย่างที่ต้องมีก่อนเข้าด่าน i — ขาดชิ้นใดชิ้นหนึ่ง = โยนข้อผิดพลาด (เรียกใหม่ได้) */
async function loadStage(theme, i, leg = true) {
  const S = theme.stages[i], L = leg ? theme.legs[i - 1] : null, arts = S.arts.map((k) => theme.arts[k]);
  const jobs = arts.map(async (a) => { await a.load(); if (!a.ok()) { a.drop(); throw new Error('ภาพฉากมาไม่ครบ'); } });
  if (S.load) jobs.push(S.load()); if (L?.wall) jobs.push(loadWall(L.wall)); if (L?.strays) jobs.push(loadWall('strays')); if (L?.gate) jobs.push(L.gate.load());
  const bad = (await Promise.allSettled(jobs)).find((r) => r.status === 'rejected'); if (bad) throw bad.reason;
  const made = []; for (const a of arts) { made.push(...a.warm?.() || []); await new Promise((ok) => setTimeout(ok, 30)); }      // เตรียมลายพื้น/แสงไว้ก่อน ไม่ให้สะดุดตอนสลับด่าน
  return made;
}
