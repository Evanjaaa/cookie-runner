/**
 * มินิเกมด่าน 4 "ปลดผนึกดาวแห่งความหวัง" + ฉากเงาราชากล้วยก่อนด่านบอส (ผู้ใช้เล่าเรื่องเอง 29 ธ.ค. 2026)
 *
 *   ดาวตกจากฟ้า → แท่นบูชาตื่น วงเวทม่วงดูดดาวเข้าลูกแก้ว น้องตกใจ หยุดวิ่ง กล้องเลื่อนให้เห็นแท่นกับผลึกครบ
 *   → น้องเห็นแสงจากแท่น นึกวิธีช่วยออก ผลึกสว่างทีละอันบอกใบ้ (บทผู้ใช้ 2 ม.ค. 2027) อ่านจบแล้วค่อยเริ่มจับเวลา
 *   → แตะผลึกให้หมุน ส่งแสงจากแท่น → ผลึก 1 → 2 → 3 → วงเวท (ผลึกละ 2–3 ทิศ · หมุนผิดไม่โดนอะไร หมุนใหม่ได้)
 *   → ทันเวลา: วงเวทร้าว แตก ดาวลอยมาหาน้อง · ไม่ทัน: ผลึกสั่นม่วง วงเวทปิด ดาวจมลงแท่น (ไม่เสียหัวใจ ไม่เสียดาวเดิม)
 *   → แท่นกับพื้นสั่น หมอกหนา ฟ้ามืด เงาราชากล้วยโผล่ในหมอก พูดขู่ แล้วคำสาปคลาย เห็นประตูอาณาจักร → วิ่งต่อ
 *
 * ไฟล์นี้คุมเรื่อง จังหวะ และภาพทั้งฉาก (seal-lab.html กับเกมใช้ตัวเดียวกัน · ภาพแต่ละชิ้นอยู่ใน render/seal-altar.js)
 * f = เวลาของเรื่อง (ช้ากว่าจริงตาม rate) · t = เฟรมจริง · ช่วงหมุนผลึกนับเวลาจริง
 */
import { ALTAR, PED_FOOT, drawAltar, drawBeam, drawCircle, drawCrystal, drawKing, drawOrb, drawPedestal, drawShard, drawSource, drawTurnHint, spark, warmSeal } from './render/seal-altar.js';
import { HOPE_FALL, drawHopeStar, drawHopeStarBurst, drawHopeStarFall } from './render/hope-star.js';
import { cloudWidth, drawCloudTalk } from './render/cloud-talk.js';
import { jelly, label, timeBar } from './render/mini-banner.js';
import { fillFullView } from './render/cover-ext.js';
import { BODY, GROUND_Y, PLAYER_X, SPEED, VIEW } from './config.js';
import { talking, unread } from './banana-lines.js';
import { KING_T, SEAL_LINES, SEAL_RUNIN, SEAL_SCRIPT, SEAL_SPEED, SEAL_T as T, glide, sealLineLife } from './seal-setup.js';

const TAU = Math.PI * 2, { W, H } = VIEW, G = GROUND_Y, RUN = SPEED.run, CAT_X = PLAYER_X + BODY.standW / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const deg = (d) => (d * Math.PI) / 180, aim = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
/** หน้าของน้องตามอารมณ์ (ชื่อตา/ปากในชุดหน้าหันข้างของโมจิ) */
export const SEAL_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' }, firm: { mouth: 'sulky' } };

// ── ผัง (พิกัดจอตอนกล้องหยุด) ──
const ORB = ALTAR.orb, SRC = ALTAR.source, C1 = [366, 214], C2 = [500, 80], C3 = [866, 128], STAR = [452, 252], STAR_R = 17;
/** dirs = ทิศที่หมุนไปได้ เรียงตามเข็มนาฬิกา · ok = ทิศที่ส่งแสงไปจุดต่อไป */
export const GEMS = [
  { kind: 'low', at: C1, dirs: [aim(C1, C2), deg(210)], ok: 0 },
  { kind: 'isle', at: C2, dirs: [aim(C2, C3), deg(64), deg(180)], ok: 0 },
  { kind: 'tall', at: C3, dirs: [deg(-52), deg(74), aim(C3, ORB)], ok: 2 },
];
const PATH = [SRC, C1, C2, C3, ORB], LEN = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), SUM = LEN.reduce((a, v) => [...a, a.at(-1) + v], [0]);
const TURN = 13, BEAM = 21, HIT = 62;                 // เฟรมต่อการหมุน · แสงวิ่งกี่ px ต่อเฟรม · รัศมีที่แตะโดน
/** ช่วงหลังรู้ผล (เฟรมของเรื่อง) */
const WIN_T = { crack: 8, burst: 62, drift: 92, got: 152, king: 284 }, LOSE_T = { shut: 44, sink: 58, gone: 104, sad: 112, king: 220 };
/** ตอนบอกใบ้: ผลึกสว่างทีละอัน เริ่มเฟรมไหน ห่างกันเท่าไหร่ */
const SHOW = { from: 26, each: 44 };
function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class StarSeal {
  /** o: { seed, rate, time, sound(name), onStar(), mood } — mood = ก้อนที่ฉากหลังอ่าน { dark, calm, gate, haze, far } */
  constructor(o = {}) {
    this.o = { ...SEAL_SPEED, ...o }; this.rnd = rng(o.seed ?? 7); this.fx = rng((o.seed ?? 7) * 31 + 5);
    this.f = 0; this.t = 0; this.pf = 0; this.ph = 'intro'; this.cam = 0; this.ok = null; this.stars = 0;
    this.cat = { speedK: 1, stand: false, dx: 0, mood: '', scared: 0, hop: 0 }; this.hopAt = -99;
    this.star = { mode: 'none' }; this.ring = 0; this.orb = 0; this.crack = 0; this.sink = 0; this.src = 0; this.wake = 0; this.dim = 0; this.cue = ''; this.cueT = 0; this.show = -1;
    // สุ่มทิศเริ่มต้น: ทุกอันต้องหันผิดก่อนเสมอ
    this.gems = GEMS.map((q) => { const wrong = q.dirs.map((_, i) => i).filter((i) => i !== q.ok), n = wrong[Math.floor(this.rnd() * wrong.length)]; return { ...q, n, a: q.dirs[n], from: q.dirs[n], to: q.dirs[n], turn: 1, queue: 0, gold: 0, jolt: 0, bad: 0, shake: 0 }; });
    this.reach = 0; this.lit = 0; this.left = this.o.time * 60; this.idle = 0; this.hover = -1; this.tapped = 0;
    this.talks = []; this.bits = []; this.shards = []; this.quake = 0; this.kingK = 0; this.kingEyes = 0; this.kf = -1; this.go = 0;
    this.mood = Object.assign(this.o.mood || {}, { dark: 0, calm: 0, gate: 0, haze: 0, far: (c, above) => this.drawFar(c, above) });
  }
  say(name, ...a) { this.o.sound?.(name, ...a); }
  /** พูดประโยคใหม่: กล่องเดิมของคนเดียวกันหุบก่อน แล้วกล่องใหม่ค่อยเด้ง */
  talk(key) { const who = SEAL_SCRIPT[key].who, old = this.talks.some((q) => q.who === who && q.life - q.t > 1 && SEAL_LINES[q.key]); this.hush(who); this.talks.push({ key, who, t: old ? -7 : 0, ...sealLineLife(key) }); }
  hush(who) { for (const q of this.talks) if (!who || q.who === who) q.life = Math.min(q.life, q.t + 7); }
  get read() { return !unread(this.talks); }
  /** ประกายเวทกระจายจากจุด (พิกัดจอตอนกล้องหยุด) */
  puffs(x, y, n, gold, v = 2.4) { for (let i = 0; i < n; i++) { const r = this.fx, a = r() * TAU, s = v * (0.35 + r()); this.bits.push({ x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 14, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.4, s: 2.2 + r() * 3.6, r: r() * TAU, gold: r() < gold, t: 0, life: 26 + r() * 26 }); } }

  // ── ผู้เล่น ──
  /** ผลึกที่จุดนี้ของจอ (−1 = ไม่โดน) */
  hit(x, y) { if (this.ph !== 'play' || this.solved) return -1; let best = -1, d = HIT; this.gems.forEach((q, i) => { const e = Math.min(Math.hypot(x - q.at[0], y - q.at[1]), Math.abs(x - q.at[0]) < 34 && y > q.at[1] && y < q.at[1] + (q.kind === 'isle' ? 80 : 400) ? HIT - 8 : 1e9); if (e < d) { d = e; best = i; } }); return best; }
  turn(i) {
    const q = this.gems[i]; if (!q || this.ph !== 'play' || this.solved) return false; this.idle = 0; this.tapped++;
    if (q.turn < 1) { q.queue = Math.min(2, q.queue + 1); return true; }
    this.spin(q); return true;
  }
  spin(q) {
    const N = q.dirs.length, was = q.dirs[q.n]; q.n = (q.n + 1) % N; let d = q.dirs[q.n] - was; while (d <= 0.01) d += TAU; q.from = q.a = was; q.to = was + d; q.turn = 0;
    this.say('swish'); this.puffs(...q.at, 7, 0.35, 1.7); const i = this.gems.indexOf(q); this.reach = Math.min(this.reach, SUM[i + 1]);
  }
  /** ผลึกอันแรกที่ยังหันผิด (3 = ครบแล้ว) */
  get need() { const i = this.gems.findIndex((q) => q.n !== q.ok || q.turn < 1); return i < 0 ? 3 : i; }
  get solved() { return this.ph === 'play' && this.gems.every((q) => q.n === q.ok && !q.queue); }

  // ── เดินเวลา ──
  step(dt = 1) { for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left)); }
  tick(raw) {
    const k = this.ph === 'done' || this.ph === 'play' ? 1 : 1 - (1 - this.o.rate) * ease(clamp((this.f - 20) / 40)), dt = raw * k, was = this.f, f = (this.f += dt), at = (n) => was < n && f >= n;
    this.t += raw; const p0 = this.pf, pf = (this.pf += this.ph === 'play' ? raw : dt), hit = (n) => p0 < n && pf >= n, x0 = this.cam + this.cat.dx;
    if (this.ph === 'intro') this.intro(f, at, dt);
    else if (this.ph === 'play') this.play(raw, hit);
    else if (this.ph === 'win') this.win(pf, hit, dt);
    else if (this.ph === 'lose') this.lose(pf, hit, dt);
    else if (this.ph === 'king') this.king(pf, hit, raw);
    else if (this.ph === 'done') this.cam += RUN * raw;
    const v = (this.cam + this.cat.dx - x0) / (RUN * raw); this.cat.speedK = v; this.cat.stand = Math.abs(v) < 0.03;
    const h = f - this.hopAt; this.cat.hop = h >= 0 && h < 18 ? 15 * Math.sin((h / 18) * Math.PI) : 0; this.cat.scared = Math.max(0, this.cat.scared - 0.02 * dt);
    this.beam(raw);
    for (const q of this.gems) { q.jolt = Math.max(0, q.jolt - 0.09 * raw); q.shake *= 0.93 ** raw; if (q.turn < 1) { q.turn = Math.min(1, q.turn + raw / TURN); q.a = q.from + (q.to - q.from) * back(q.turn); if (q.turn >= 1) { q.a = q.from = q.to = q.dirs[q.n]; q.jolt = 1; this.say(q.n === q.ok ? 'pairTing' : 'thump'); if (q.queue) { q.queue--; this.spin(q); } } } }
    this.quake = Math.max(0, this.quake - 0.2 * dt - this.quake * 0.04 * dt);
    for (const b of this.bits) { b.t += raw; b.x += b.vx * raw; b.y += b.vy * raw; b.vx *= 0.95 ** raw; b.vy = b.vy * 0.95 ** raw - 0.012 * raw; }
    for (const s of this.shards) { s.t += raw; s.vy += 0.2 * raw; s.x += s.vx * raw; s.y += s.vy * raw; s.r += s.vr * raw; if (s.y > G - 2 && s.vy > 0) { s.y = G - 2; s.vy *= -0.32; s.vx *= 0.6; s.vr *= 0.5; } }
    for (const q of this.talks) q.t += raw; const live = (q) => q.t < q.life; this.talks = this.talks.filter(talking); this.bits = this.bits.filter(live); this.shards = this.shards.filter(live);
  }
  next(ph) { this.ph = ph; this.pf = 0; }

  intro(f, at, dt) {
    this.cam = glide(f, T.slow); this.cat.dx = glide(f, T.brake) - this.cam;
    this.mood.haze = 0.5 * ease(clamp((f - 30) / 90)); this.mood.dark = 0.12 * ease(clamp((f - T.wake) / 50));
    if (at(T.star)) { this.star = { mode: 'fall', t: 0 }; this.say('hopeStarDrop'); }
    if (at(T.star + 18)) { this.talk('star'); this.cat.mood = 'happy'; }
    if (this.star.mode === 'fall') this.star.t = ((f - T.star) * HOPE_FALL.T) / (T.land - T.star);
    // แท่นตื่น: ตรากล้วยเรือง วงเวทกาง
    if (at(T.wake)) { this.say('snowCharge'); this.quake = 3; }
    this.wake = ease(clamp((f - T.wake) / 26)); this.ring = back(clamp((f - T.wake - 6) / 30));
    if (at(T.wake + 14)) { this.cat.mood = 'hurt'; this.cat.scared = 1; this.hopAt = f; this.say('startle'); }
    if (at(T.pull)) { this.star = { mode: 'pull', t: 0 }; this.say('warp'); }
    if (this.star.mode === 'pull') { this.star.t = clamp((f - T.pull) / (T.shut - T.pull)); if (this.fx() < 0.6) { const [x, y] = this.pullAt(this.star.t); this.puffs(x, y, 1, 0.6, 0.9); } }
    this.orb = back(clamp((f - T.shut + 14) / 20)) * (f > T.shut - 14 ? 1 : 0);
    if (at(T.shut)) { this.star = { mode: 'caged' }; this.say('snowConjure'); this.quake = 4; this.puffs(...ORB, 16, 0.2, 3); }
    if (at(T.shut + 10)) { this.talk('trap'); this.cue = 'trap'; this.cueT = 0; }
    if (this.cue) this.story(dt);
  }
  /** หลังดาวโดนขัง: เดินเรื่องตามบทพูด ประโยคก่อนหน้าอ่านจบแล้วจึงไปขั้นถัดไป */
  story(dt) {
    const was = this.cueT, q = (this.cueT += dt), on = (n) => was < n && q >= n, read = this.read && q > 16, next = (n) => { this.cue = n; this.cueT = 0; this.talk(n); };
    if (this.cue === 'trap') { if (read) { this.cat.mood = 'firm'; this.hopAt = this.f; this.say('mew'); next('help'); } }
    else if (this.cue === 'help') { if (read) { this.cat.mood = ''; this.say('crystal'); this.puffs(...SRC, 12, 1, 2); next('odd'); } }
    else if (this.cue === 'odd') { this.src = ease(clamp(q / 14)); if (read) { this.src = 1; this.say('huh'); next('hint'); } }
    else {
      const i = Math.floor((q - SHOW.from) / SHOW.each); this.show = i >= 0 && i < 3 ? i : -1; this.showK = this.show < 0 ? 0 : Math.sin(Math.PI * clamp(((q - SHOW.from) % SHOW.each) / SHOW.each));
      for (let n = 0; n < 3; n++) if (on(SHOW.from + n * SHOW.each + 1)) { const g = this.gems[n]; g.jolt = 1; this.say('crystal'); this.puffs(...g.at, 12, 1, 2.4); }
      if (read && q > SHOW.from + 3 * SHOW.each + 6) { this.cue = ''; this.show = -1; this.cam = SEAL_RUNIN; this.next('play'); }
    }
  }
  /** ดาวหมุนวนเข้าหาลูกแก้ว */
  pullAt(k) { const e = ease(k), a = e * TAU * 1.15, R = Math.sin(Math.PI * e) * 34; return [STAR[0] + (ORB[0] - STAR[0]) * e + Math.cos(a) * R, STAR[1] + (ORB[1] - STAR[1]) * e - Math.sin(a) * R * 0.8]; }

  play(raw, hit) {
    this.idle += raw; const sec = Math.ceil(this.left / 60);
    if (!this.solved) { this.left = Math.max(0, this.left - raw); const s = Math.ceil(this.left / 60); if (s !== sec && s < 5 && s > 0) this.say('pat'); }
    this.mood.dark = 0.12 + 0.12 * (1 - this.left / (this.o.time * 60));
    if (this.lit >= 2 && !this.said && !this.solved) { this.said = true; this.talk('near'); }
    if (this.reach >= SUM[4]) { this.ok = true; this.hover = -1; this.hush(); this.next('win'); }
    else if (this.left <= 0 && !this.solved) { this.ok = false; this.hover = -1; this.hush(); this.next('lose'); }
  }
  /** แสงวิ่งไปตามผลึกที่หันถูก หยุดที่อันแรกที่หันผิด */
  beam(raw) {
    const on = this.ph === 'play' || this.ph === 'win', to = on ? SUM[this.ph === 'win' ? 4 : this.need + 1] : 0;
    if (on) this.reach = Math.min(to, this.reach + BEAM * raw * (this.ph === 'win' ? 2 : 1));
    this.gems.forEach((q, i) => {
      const has = on && this.reach >= SUM[i + 1] - 0.5, good = has && q.turn >= 1 && q.n === q.ok;
      if (good && !q.good) { this.say('crystal'); q.jolt = 1; this.puffs(...q.at, 12, 1, 2.6); } q.good = good;
      q.gold = clamp(q.gold + (good ? 0.12 : -0.14) * raw * (this.ph === 'king' || this.ph === 'lose' ? 0.4 : 1)); q.bad = clamp(q.bad + (has && !good && q.turn >= 1 ? 0.12 : -0.25) * raw);
    });
    this.lit = this.gems.findIndex((q) => !q.good); if (this.lit < 0) this.lit = 3;
    if (this.ph === 'lose' || this.ph === 'king') this.src = Math.max(0, this.src - 0.03 * raw);
  }

  win(f, hit, dt) {
    this.crack = ease(clamp((f - WIN_T.crack) / (WIN_T.burst - WIN_T.crack - 6))); this.mood.dark = Math.max(0, this.mood.dark - 0.01 * dt); this.mood.haze = Math.max(0.2, this.mood.haze - 0.01 * dt);
    if (hit(1)) this.say('sweetShimmer'); for (const n of [WIN_T.crack, WIN_T.crack + 20, WIN_T.crack + 38]) if (hit(n)) { this.say('snowCrack'); this.quake = 2.6; this.puffs(...ORB, 8, 0.8, 2.4); }
    if (hit(WIN_T.burst)) {
      this.say('snowShatter'); this.say('introShine'); this.quake = 6; this.orb = 0; this.star = { mode: 'free', t: 0 }; this.flash = { at: ORB, f0: this.t }; this.puffs(...ORB, 46, 0.55, 6);
      for (let i = 0; i < 22; i++) { const r = this.fx, a = r() * TAU, v = 2.2 + r() * 4.4; this.shards.push({ x: ORB[0] + Math.cos(a) * 32, y: ORB[1] + Math.sin(a) * 32, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.6, s: 0.55 + r() * 0.8, r: r() * TAU, vr: (r() - 0.5) * 0.4, gold: r() < 0.4, t: 0, life: 60 + r() * 40 }); }
      this.cat.mood = 'happy';
    }
    if (f > WIN_T.burst) this.ring = Math.max(0, this.ring - 0.06 * dt);
    if (f > WIN_T.drift) this.star.t = clamp((f - WIN_T.drift) / (WIN_T.got - WIN_T.drift));
    if (hit(WIN_T.got)) { this.star = { mode: 'got' }; this.stars++; this.o.onStar?.(); this.say('hopeStar', 2); this.hopAt = this.f; this.flash = { cat: true, f0: this.t }; this.popAt = this.t; }
    if (hit(WIN_T.got + 8)) this.talk('yay');
    if (f >= WIN_T.king && this.read) this.next('king');
  }
  /** ดาวค่อย ๆ ลอยมาหาน้อง ผ่านช่องระหว่างผลึกหนึ่งกับสอง */
  driftAt(k) { const e = ease(k), [x, y] = this.hand(); return [ORB[0] + (x - ORB[0]) * e, ORB[1] + (y - ORB[1]) * e - Math.sin(Math.PI * e) * 80 + 5 * Math.sin(this.t * 0.08)]; }
  hand() { return [CAT_X + this.cat.dx + 34, G - 62 - this.cat.hop]; }

  lose(f, hit, dt) {
    if (hit(1)) { this.say('shadow'); for (const q of this.gems) q.shake = 1; } if (f < LOSE_T.shut) { for (const q of this.gems) q.shake = Math.max(q.shake, 0.8); this.quake = Math.max(this.quake, 1.4); if (this.fx() < 0.5) { const q = this.gems[Math.floor(this.fx() * 3)]; this.puffs(...q.at, 1, 0, 2); } }
    if (hit(6)) this.cat.mood = 'hurt';
    if (hit(LOSE_T.shut)) { this.say('warp'); this.puffs(...ORB, 14, 0.1, 3); }
    this.ring = 1 - 0.7 * ease(clamp((f - LOSE_T.shut) / 40)); if (f > LOSE_T.gone - 12) this.ring = Math.max(0, 0.3 - (f - LOSE_T.gone + 12) * 0.025);
    this.sink = clamp((f - LOSE_T.sink) / (LOSE_T.gone - LOSE_T.sink)) ** 1.7; if (hit(LOSE_T.gone)) { this.star = { mode: 'none' }; this.orb = 0; this.say('thump'); this.quake = 4; this.puffs(ORB[0], 276, 16, 0.3, 2.6); }
    if (hit(LOSE_T.sad)) { this.cat.mood = 'sad'; this.talk('sad'); this.popAt = this.t; }
    if (f >= LOSE_T.king && this.read) this.next('king');
  }

  // ── เงาราชากล้วย ──
  king(f, hit, raw) {
    const K = KING_T;
    // ราชาพูดจบประโยคแรกแล้วค่อยท้าต่อ เงายังไม่จางจนกว่าจะอ่านครบ
    if (f > K.say + 20 && !this.dared && this.read) { this.dared = true; this.talk('dare'); this.say('bananaRoar'); this.quake = Math.max(this.quake, 4); }
    if (!this.told && f >= K.fade - 24) { if (this.dared && this.read) this.told = true; else f = this.pf = K.fade - 24; }
    const up = ease(clamp((f - K.quake) / 66)), calm = ease(clamp((f - K.calm + 20) / 70)); this.kf = f;
    if (hit(K.quake + 1)) { this.say('bananaQuake'); this.quake = 7; this.hush(); } if (hit(K.quake + 6)) { this.cat.mood = 'hurt'; this.cat.scared = 1; this.hopAt = this.f; this.say('startle'); }
    if (f < K.rise + 30) this.quake = Math.max(this.quake, 2.6); if (hit(K.rise)) this.say('shadow'); if (hit(K.say - 6)) this.say('bananaRoar');
    this.mood.haze = up * (1 - calm); this.mood.dark = 0.86 * up * (1 - calm); this.mood.calm = calm; this.dim = up * (1 - calm);
    this.kingK = ease(clamp((f - K.rise) / 64)) * (1 - ease(clamp((f - K.fade) / 60))); this.kingEyes = ease(clamp((f - K.eyes + 22) / 22)) * (1 - ease(clamp((f - K.fade) / 26)));
    if (hit(K.say)) this.talk('king'); if (hit(K.fade - 20)) this.say('bananaChuckle');
    if (hit(K.calm)) { this.say('cineSpot'); this.cat.mood = ''; } this.mood.gate = ease(clamp((f - K.calm - 14) / 66)); if (hit(K.calm + 26)) this.say('introShine');
    if (hit(K.brave)) { this.talk('brave'); this.cat.mood = 'happy'; }
    if (f >= K.go) { const n = K.end - K.go, g0 = this.go; this.go = Math.min(n, this.go + raw); const run = (g) => { const k = g / n; return RUN * n * (k * k * k - (k ** 4) / 2); }; this.cam += run(this.go) - run(g0); this.cat.dx = this.stop * (1 - ease(this.go / n)); if (this.go > 20) this.cat.mood = ''; if (this.go >= n) { this.cat.dx = 0; this.next('done'); } } else this.stop = this.cat.dx;
  }
  /** เงาราชากล้วยกำลังขู่อยู่ (พื้นเริ่มสั่น → เงาจางหมด ฟ้ากลับมาสว่าง) */
  get menace() { return this.ph === 'king' && this.pf < KING_T.calm; }
  get shake() { const q = this.quake; return q > 0.05 ? [Math.sin(this.t * 1.9) * q * 0.5, Math.abs(Math.cos(this.t * 2.3)) * q * 0.4] : [0, 0]; }
  get popping() { return this.popAt != null && this.t - this.popAt < 104; }
  get gone() { return this.ph === 'done' && this.cam > SEAL_RUNIN + W + 20; }

  // ── วาด ──
  /** เงาในหมอกไกล (ฉากหลังเรียกระหว่างภูเขากับผา) */
  drawFar(c) { if (this.kingK > 0.01) drawKing(c, 738 - (this.cam - SEAL_RUNIN) * 0.05, 296 + 26 * (1 - this.kingK), 3, this.kingK, this.kingEyes, this.t); }
  /** ทุกอย่างหลังตัวน้อง */
  draw(c, cam = this.cam) {
    const dx = SEAL_RUNIN - cam, t = this.t; if (dx > W || dx < -W - 20) return;
    c.save(); c.translate(dx, 0);
    c.fillStyle = 'rgba(52,22,56,.26)'; for (const [x, r] of [[640, 146], [366, 42], [866, 46]]) { c.beginPath(); c.ellipse(x, G + 3, r, 6, 0, 0, TAU); c.fill(); }
    drawAltar(c, 640, G + 1); this.glyph(c); drawSource(c, ...SRC, this.src, t);
    const sunk = this.sink, oy = ORB[1] + 88 * sunk, or = ALTAR.r * (1 - 0.72 * sunk), jit = (this.crack > 0 && this.orb ? this.crack * 2.4 : 0) + (this.ph === 'lose' ? 1.6 : 0), ox = ORB[0] + Math.sin(t * 2.1) * jit;
    drawCircle(c, ORB[0], ORB[1] + 60 * sunk, this.ring, t, this.ok ? this.crack : 0);
    if (this.orb > 0.01) {
      const k = clamp(this.orb) * (1 - clamp((sunk - 0.7) / 0.3)); drawOrb(c, ox, oy, or * this.orb, { k, tick: t });
      if (this.star.mode === 'caged') drawHopeStar(c, ox + 2.4 * Math.sin(t * 0.19), oy + 2 * Math.sin(t * 0.23), STAR_R * (1 - 0.7 * sunk), t / 60, { bob: false, fx: false });
      drawOrb(c, ox, oy, or * this.orb, { front: true, k, crack: this.ok ? this.crack : 0, tick: t });
    }
    for (const q of this.gems) drawPedestal(c, q.kind, ...this.gemAt(q));
    this.beams(c, t); const near = this.ph === 'play' ? this.need : -1;
    this.gems.forEach((q, i) => {
      const [x, y] = this.gemAt(q); drawCrystal(c, i, x, y, { a: q.a, dirs: q.dirs, gold: q.gold, lit: q.good ? 1 : 0, hot: (this.hover === i ? 1 : 0) + (this.show === i ? this.showK : 0) + (this.ph === 'win' ? 0.8 * this.crack : 0), jolt: q.jolt, curse: this.ph === 'lose' ? q.shake : 0, tick: t });
      if (i === near && !this.solved) drawTurnHint(c, x, y, t, clamp((this.tapped ? (this.idle - 150) / 26 : (this.pf - 4) / 20)));
    });
    for (const s of this.shards) { c.globalAlpha = clamp((s.life - s.t) / 18); drawShard(c, s.x, s.y, s.s, s.r, s.gold); } c.globalAlpha = 1;
    for (const b of this.bits) { const k = Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * b.t / b.life)); c.globalAlpha = k; c.fillStyle = b.gold ? '#FFDC6A' : '#D79BFF'; spark(c, b.x, b.y, b.s * (0.5 + 0.5 * k) * 1.5, b.r); c.fillStyle = '#FFFFFF'; spark(c, b.x, b.y, b.s * 0.6 * k, b.r); } c.globalAlpha = 1;
    const st = this.star; if (st.mode === 'fall') drawHopeStarFall(c, ...STAR, st.t, t / 60, 3, STAR_R); else if (st.mode === 'pull') { const [x, y] = this.pullAt(st.t); drawHopeStar(c, x, y, STAR_R, t / 60, { bob: false, seed: st.t * 4 }); }
    if (this.flash && !this.flash.cat) { const k = (t - this.flash.f0) / 34; if (k < 1) drawHopeStarBurst(c, ...ORB, k, 34); }
    c.restore();
  }
  /** ตรากล้วยบนแท่นเรืองตอนแท่นตื่น */
  glyph(c) { const k = this.wake * (this.ph === 'king' ? 1 - this.mood.calm : this.ph === 'done' ? 0 : 1); if (k < 0.02) return; c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(640, 276, 2, 640, 276, 62), a = k * (0.34 + 0.12 * Math.sin(this.t * 0.09)); g.addColorStop(0, this.ok ? `rgba(255,200,90,${a})` : `rgba(206,110,255,${a})`); g.addColorStop(1, 'rgba(206,110,255,0)'); c.fillStyle = g; c.fillRect(570, 214, 140, 124); c.restore(); }
  gemAt(q) { const s = q.shake * 2.2; return [q.at[0] + Math.sin(this.t * 1.9 + q.at[0]) * s, q.at[1] + (q.kind === 'isle' ? 2.6 * Math.sin(this.t * 0.03) : 0)]; }
  beams(c, t) {
    const a = this.ph === 'win' ? 1 - ease(clamp((this.pf - WIN_T.burst) / 26)) : this.ph === 'play' ? 1 : 0; if (a <= 0) return; const P = [SRC, ...this.gems.map((q) => this.gemAt(q)), ORB];
    for (let i = 0; i < 4; i++) { const u = clamp((this.reach - SUM[i]) / LEN[i]); if (u > 0) drawBeam(c, ...P[i], ...P[i + 1], u, a, true, t); }
    this.gems.forEach((q, i) => { if (q.bad > 0.01) { const [x, y] = P[i + 1], L = 40 + 86 * ease(q.bad); drawBeam(c, x, y, x + Math.cos(q.a) * L, y + Math.sin(q.a) * L, 1, q.bad * a, false, t); } });
  }

  /** หน้าตัวน้อง: ความมืดขอบจอ ดาวที่ลอยมา กล่องคำพูด เวลา ป้าย */
  drawFront(c, cam = this.cam) {
    const t = this.t, st = this.star, dx = SEAL_RUNIN - cam;
    if (this.dim > 0.01) { const g = c.createRadialGradient(W * 0.6, H * 0.4, 120, W * 0.55, H * 0.46, 600); g.addColorStop(0, `rgba(36,14,66,${0.1 * this.dim})`); g.addColorStop(1, `rgba(36,14,66,${0.66 * this.dim})`); c.fillStyle = g; fillFullView(c, W, H); }
    if (st.mode === 'free') {
      const at = (k) => { const [x, y] = this.driftAt(k); return [x + dx * (1 - k), y]; }; if (st.t > 0) for (let i = 7; i >= 1; i--) { const k = clamp(st.t - i * 0.03), [x, y] = at(k); c.globalAlpha = 0.4 * (1 - i / 8) * clamp(st.t * 6); c.fillStyle = i % 2 ? '#FFE48A' : '#FFC6E4'; c.beginPath(); c.arc(x, y, 9 * (1 - i / 9), 0, TAU); c.fill(); }
      c.globalAlpha = 1; const [x, y] = at(st.t); drawHopeStar(c, x, y, STAR_R + 3 * (1 - st.t), t / 60, { bob: false });
    }
    if (this.flash?.cat) { const k = (t - this.flash.f0) / 28; if (k < 1) drawHopeStarBurst(c, ...this.hand(), k, 16); }
    for (const q of this.talks) this.drawTalk(c, q);
    if (this.ph === 'play' || (this.ph !== 'intro' && this.pf < 12 && this.ph !== 'king' && this.ph !== 'done')) this.clock(c, this.ph === 'play' ? clamp(this.pf / 14) : 1 - this.pf / 12);
    if (this.popping) { const k = (t - this.popAt) / 104; this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ดาวถูกผนึกไว้ก่อน ไม่เป็นไรนะ', 58 - 8 * ease(k), clamp(k * 9) * clamp((1 - k) * 6), this.ok ? 'gold' : 'plum', back(clamp(k * 7))); }
  }
  drawTalk(c, q) {
    const text = SEAL_LINES[q.key]; if (!text) return;       // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), w = cloudWidth(c, text) / 2 + 12, k = back(a) * ease(z);
    if (q.who === 'king') return drawCloudTalk(c, { text, x: clamp(330, w + 12, W - w - 12), y: 88, tx: 596, ty: 150, k, tone: 'king', t: this.f });
    const tx = CAT_X + this.cat.dx - 6, ty = G - 104 - this.cat.hop; drawCloudTalk(c, { text, x: clamp(tx - 6, w + 12, W - w - 12), y: Math.max(48, ty - 60), tx, ty, k, tone: 'cat', t: this.f });
  }
  /** เวลาหมุนผลึก: ตัวเลขวินาที + หลอดที่ค่อย ๆ หด */
  clock(c, a) {
    c.save(); c.globalAlpha *= a; c.translate(706, 34 - 20 * (1 - ease(a))); timeBar(c, this.left, this.o.time * 60, this.solved); c.restore();
  }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.font = '700 22px Mali, Mitr, sans-serif'; const w = c.measureText(text).width + 54;
    c.translate(Math.min(W - w / 2 - 12, 552 + w / 2), y); c.scale(s, s);     // เยื้องขวา ไม่ทับผลึกอันที่สอง
    jelly(c, w, 42, tone); label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}
/** เตรียมภาพทุกชิ้นก่อนถึงแท่น (เงาราชากล้วยโหลดเอง) */
export const warmStarSeal = () => warmSeal(GEMS.map((q) => q.dirs));
