/**
 * มินิเกม "เจ้ากล้วยจอมซนแห่งเถาวัลย์" — ด่าน 2 ของผจญภัยรายสัปดาห์ (ผู้ใช้ออกแบบเรื่องเอง 28 ธ.ค. 2026)
 *
 *   น้องวิ่งอยู่ ดาวลอยลงมาจากฟ้าไปติดเถาวัลย์ → พุ่มไม้สั่น ลูกสมุนกระโดดออกมาคว้าเถา แย่งดาว หันมายิ้มเยาะ
 *   → น้องชะลอแล้วหยุด ลูกสมุนโหนซ้ายขวาเป็นจังหวะสม่ำเสมอ ถือดาวตลอด
 *   → กดกระโดดตอนดาวเข้ามาใกล้ = คว้าได้ · โหนรอบแรกให้ดูก่อน แล้วมีโอกาสจริงตามจำนวนรอบ (กดได้ตั้งแต่รอบแรก)
 *   → คว้าได้: ลูกสมุนตกใจ เถาเสียจังหวะ กระโดดหนีเข้าพุ่ม · อด: หัวเราะ โหนหนีขึ้นยอดไม้พร้อมดาว ไม่เสียหัวใจ
 *
 * ผู้ใช้ไม่ให้มีแถบจับจังหวะบนจอ: ตัวบอกจังหวะมีแค่ดาวที่สว่างขึ้นเล็กน้อย ซึ่งคิดจากการกระโดดจริง
 * (this.good = ถ้ากดตอนนี้จะคว้าได้ไหม) แสงจึงไม่หลอก แม้ผู้ใช้ปรับความเร็วการโหน
 *
 * ช่วงเปิดเรื่องกับตอนจบเดินด้วย rate · ช่วงโหนเดินเวลาจริง (การกระโดดเป็นฟิสิกส์เดียวกับเกม)
 * body = ตัวน้องจากหน้าที่เรียก { y, onGround, jump(), step(speed, dt) } — หน้าแล็บกับเกมใช้ Player ตัวจริงทั้งคู่
 */
import { drawSwingMinion, handAt, loadSwingMinion, MINION_H, SWING_POSES } from './render/minions/swing-minion.js';
import { drawHopeStar, drawHopeStarBurst, drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { jelly, label } from './render/mini-banner.js';
import { drawUnder } from './render/jungle-art.js';
import { VINE_LINES, VINE_RUNIN, VINE_SLOW, VINE_SPEED, vineLineLife } from './vine-setup.js';
import { BODY, GROUND_Y, PHYSICS, PLAYER_X, SPEED, VIEW } from './config.js';

const TAU = Math.PI * 2, W = VIEW.W, G = GROUND_Y, RUN = SPEED.run, CAT_X = PLAYER_X + BODY.standW / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) ** 3, back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** ผังบนจอตอนกล้องหยุดแล้ว */
export const VINE = {
  pivot: [482, -150],           // จุดแขวนเถา อยู่เหนือขอบบน (iPad เห็นสูงขึ้นไปอีก 135)
  len: 322, angle: 0.56,        // ยาวถึงมือลูกสมุน · โหนกว้างสุดข้างละกี่เรเดียน
  bush: 800,                    // พุ่มไม้ที่ลูกสมุนซ่อน
  star: 17,
  reach: [16, -66, 35, 37],     // เขตที่น้องคว้าถึง: เยื้องจากกลางตัว x, y จากเท้า, ครึ่งกว้าง, ครึ่งสูง
  rest: 60,                     // กระโดดพลาดแล้วต้องตั้งหลักกี่เฟรม (หน้าจ๋อย) · กดรัวจึงไม่ช่วย ต้องดูจังหวะ
};
/** จังหวะช่วงเปิดเรื่อง (เฟรมของเรื่อง) */
export const VINE_T = {
  star: 14, stuck: 82, slow: VINE_SLOW,                // ดาวลอยลง → ติดเถา · น้องชะลอแล้วหยุด
  shake: 112, pop: 146, grab: 174, snatch: 200, tease: 222,   // พุ่มสั่น · กระโดดออก · จับเถา · คว้าดาว · หันมายิ้มเยาะ
  pull: 296, play: 332,                                // ไกวไปตั้งต้นฝั่งขวา → เริ่มโหน
};
const T = VINE_T;
export const VINE_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' } };

const camAt = (f) => { const [a, b] = T.slow, k = clamp((f - a) / (b - a)); return RUN * (Math.min(f, a) + (b - a) * (k - k * k * k + k ** 4 / 2)); };

/** มือที่จับเถา + มุมเอียงของตัว เมื่อเถาทำมุม a (ขวาเป็นบวก) กำลังเปลี่ยน v ต่อเฟรม */
function hold(a, v = 0, lift = 0) { const [px, py] = VINE.pivot; return { x: px + VINE.len * Math.sin(a), y: py - lift + VINE.len * Math.cos(a), rot: -a + v * 6 }; }
/** น้องที่เท้าอยู่ y คว้าจุดนี้ถึงไหม */
function within(x, y, footY) { const [cx, cy, rx, ry] = VINE.reach; return ((x - CAT_X - cx) / rx) ** 2 + ((y - footY - cy) / ry) ** 2 <= 1; }

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class VineSwing {
  /** o: { body, seed, rate, period, chances, sound(name), onStar(), onEnd(ok) } */
  constructor(o = {}) {
    this.o = { ...VINE_SPEED, ...o };
    this.body = o.body; this.fx = rng((o.seed ?? 7) * 31 + 5);
    this.f = 0; this.ph = 'intro'; this.pf = 0; this.cam = 0;
    this.star = { mode: 'none' };        // none → fall → stuck → held → won → got (หรือ gone ไปกับลูกสมุน)
    this.mob = { pose: 'hide', was: null, since: 0 };
    this.a = 0; this.v = 0; this.lift = 0; this.kick = 0; this.glow = 0; this.shake = 0;
    this.leaves = []; this.talks = [];
    this.pass = 0; this.miss = 0; this.rest = 0; this.ok = null;
    this.cat = { speedK: 1, stand: false, mood: '', scared: 0, hop: 0 };
    this.T = this.o.period * 60; this.w = TAU / this.T;
    this.good = this.windows();
    loadSwingMinion();
  }
  say(name, ...a) { this.o.sound?.(name, ...a); }
  talk(who, key) { this.talks = this.talks.filter((q) => q.who !== who); this.talks.push({ who, key, t: 0, life: vineLineLife(key) }); }
  pose(p) { if (this.mob.pose !== p) { this.mob.was = this.mob.pose; this.mob.pose = p; this.mob.since = 0; } }

  // ── จังหวะคว้า ──
  swing(t) { return [VINE.angle * Math.cos(this.w * t), -VINE.angle * this.w * Math.sin(this.w * t)]; }
  /** ท่าตอนโหน: ขาไปซ้าย / ขาไปขวา (ใช้ทั้งวาดและคิดตำแหน่งมือ) */
  static side(v) { return v < 0 ? 'left' : 'right'; }
  starOn(a, v, pose, lift = 0) { const h = hold(a, v, lift), [x, y] = handAt(pose, h.rot); return [h.x + x, h.y + y]; }
  /** good[เฟรมในรอบ] = กดกระโดดเฟรมนี้แล้วคว้าถึงไหม (กระโดดชั้นเดียวด้วยฟิสิกส์จริง) */
  windows() {
    const n = Math.round(this.T), good = [];
    for (let s = 0; s < n; s++) {
      let y = G, vy = PHYSICS.jumpV, ok = false;
      for (let k = 1; k < 40 && !ok; k++) { vy += PHYSICS.gravity; y += vy; if (y >= G) break; const [a, v] = this.swing(s + k); ok = within(...this.starOn(a, v, VineSwing.side(v)), y); }
      good.push(ok);
    }
    return good;
  }
  /** ถ้ากดในอีก d เฟรมจะคว้าได้ไหม */
  goodIn(d = 0) { const n = this.good.length; return this.good[Math.floor(this.pf + d) % n]; }

  /** ปุ่มกระโดดของเกม · คืน true = กระโดดแล้ว */
  jump() {
    if (this.ph !== 'play' || this.rest > 0) return false;
    const kind = this.body.jump(); if (!kind || kind === 'held') return false;
    this.leapt = true; this.say(kind === 'single' ? 'jump' : 'double'); return true;
  }

  // ── เดินเวลา ──
  step(dt = 1) { for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left)); }
  tick(raw) {
    const story = this.ph === 'intro' ? 1 - (1 - this.o.rate) * ease(clamp((this.f - 20) / 40)) * ease(clamp((T.play - this.f) / 20)) : this.ph === 'win' || this.ph === 'lose' ? this.o.rate : 1;
    const dt = raw * story * (this.freeze > 0 ? 0.12 : 1);
    if (this.freeze > 0) this.freeze -= raw;
    const was = this.f, f = (this.f += dt), at = (n) => was < n && f >= n, cam = this.cam;
    this.pf += dt; this.mob.since += dt;
    if (this.ph === 'intro') this.intro(f, at, dt);
    else if (this.ph === 'play') this.play(dt);
    else if (this.ph === 'win') this.win(dt, raw);
    else if (this.ph === 'lose') this.lose(dt, raw);
    else this.cam += RUN * raw;
    this.cat.speedK = (this.cam - cam) / (RUN * raw); this.cat.stand = Math.abs(this.cat.speedK) < 0.03;
    const air = !this.body.onGround;
    this.body.step(Math.abs(this.cat.speedK) * RUN, raw * (this.freeze > 0 ? 0.12 : 1));
    if (air && this.body.onGround) { this.say('land'); if (this.ph === 'play') { this.rest = VINE.rest; this.miss++; if (this.star.mode === 'held') { this.jeer = 46; this.say('bananaChuckle'); } } }
    else this.rest = Math.max(0, this.rest - raw);
    if (this.ph === 'play') this.reach();
    this.shake = Math.max(0, this.shake - 0.03 * dt); this.kick *= 0.95 ** dt;
    for (const l of this.leaves) { l.t += dt; l.vy = Math.min(1.2, l.vy + 0.1 * dt); l.vx *= 0.97 ** dt; l.x += (l.vx + Math.sin(l.t * 0.09) * 0.8) * dt; l.y = Math.min(G + 2, l.y + l.vy * dt); l.r += l.vr * dt; }
    for (const q of this.talks) q.t += dt;
    this.leaves = this.leaves.filter((l) => l.t < l.life); this.talks = this.talks.filter((q) => q.t < q.life);
  }
  leaf(x, y, n, power = 1) {
    for (let i = 0; i < n; i++) { const r = this.fx; this.leaves.push({ x: x + (r() - 0.5) * 70, y: y + (r() - 0.5) * 20, vx: (r() - 0.5) * 5 * power, vy: (-1.2 - r() * 2.6) * power, r: r() * TAU, vr: (r() - 0.5) * 0.16, t: r() * 30, life: 80 + r() * 40, s: 3.6 + r() * 3, c: ['#9BD45A', '#5DB04A', '#3E9447'][Math.floor(r() * 3)] }); }
  }
  /** จุดบนจอ → พิกัดฉาก (ใบไม้ปลิวอยู่กับที่ในโลก) */
  wx(x) { return x + VINE_RUNIN; }

  intro(f, at, dt) {
    this.cam = camAt(f);
    const sway = 0.035 * Math.sin(f * 0.05);
    if (at(T.star)) { this.star = { mode: 'fall', t: 0 }; this.say('hopeStarDrop'); }
    if (this.star.mode === 'fall') this.star.t = f - T.star;
    if (at(T.star + 34)) this.cat.mood = 'happy';
    if (at(T.stuck)) { this.star = { mode: 'stuck' }; this.kick = 0.1; this.kickAt = f; this.say('bananaRustle', 0.06); this.leaf(this.wx(VINE.pivot[0]), 150, 5, 0.6); }
    if (at(T.stuck + 10)) this.talk('cat', 'stuck');
    // ── พุ่มไม้สั่น → กระโดดออกมาคว้าเถา ──
    if (f > T.shake && f < T.pop) { this.shake = 1; if (Math.floor(f / 8) !== Math.floor((f - dt) / 8)) { this.leaf(this.wx(VINE.bush), G - 74, 1, 0.8); this.say('bananaRustle', 0.05); } }
    if (at(T.shake + 12)) { this.cat.mood = 'hurt'; this.say('huh'); }
    if (at(T.pop)) { this.pose('pop'); this.shake = 1; this.leaf(this.wx(VINE.bush), G - 80, 12, 1.3); this.say('bubblePop'); this.say('swish'); }
    if (at(T.pop + 13)) this.pose('leap');
    if (at(T.grab)) { this.pose('hang'); this.kick = -0.2; this.kickAt = f; this.say('bananaGrabCatch'); this.leaf(this.wx(VINE.pivot[0]), 120, 6); }
    if (at(T.snatch)) { this.pose('snatch'); this.star = { mode: 'held', t: 0, from: this.hook() }; this.say('swish'); }
    if (this.star.mode === 'held') this.star.t += dt;
    if (at(T.tease)) { this.pose('tease'); this.cat.mood = 'hurt'; this.talk('mob', 'mine'); this.say('bananaChuckle'); }
    if (at(T.pull)) { this.pose('right'); this.cat.mood = ''; this.say('swish'); }
    this.cat.scared = clamp((f - T.pop) / 6) * clamp((T.tease + 30 - f) / 16);
    const old = this.a, q = clamp((f - T.pull) / (T.play - T.pull));
    this.a = (sway + this.wobble(f)) * (1 - ease(q)) + VINE.angle * ease(q);     // ไกวไปตั้งต้นขวาสุด ความเร็วเป็นศูนย์พอดีตอนเริ่มโหน
    this.v = (this.a - old) / dt;
    if (f >= T.play) this.go('play');
  }
  wobble(f) { return this.kick * Math.cos((f - (this.kickAt ?? f)) * 0.16 + Math.PI / 2); }
  hook() { const h = hold(this.a, 0, this.lift); return [h.x - 4, h.y + 8]; }      // ง่ามปลายเถาที่ดาวติดอยู่
  go(ph) { this.ph = ph; this.pf = 0; if (ph === 'win' || ph === 'lose') for (const q of this.talks) q.life = Math.min(q.life, q.t + 7); }

  play(dt) {
    const t = this.pf, n = this.o.chances + 1, k = t / this.T;      // รอบแรกโหนให้ดูก่อน
    [this.a, this.v] = this.swing(t);
    const pass = Math.floor(k);
    if (pass !== this.pass) { this.pass = pass; if (pass === n - 1) this.talk('mob', 'last'); }
    this.jeer = Math.max(0, (this.jeer || 0) - dt); this.cat.mood = this.rest > 0 ? 'sad' : '';
    this.pose(this.jeer > 0 && this.v > 0 ? 'tease' : VineSwing.side(this.v));
    if (Math.abs(this.v) > Math.abs(VINE.angle * this.w) * 0.995 && !this.whoosh) { this.whoosh = true; this.say('bananaRustle', 0.035); } else if (Math.abs(this.v) < 0.004) this.whoosh = false;
    const want = this.goodIn(0) || this.goodIn(9) ? 1 : 0;           // สว่างก่อนถึงจังหวะนิดหนึ่ง ให้มีเวลากด
    this.glow += (want - this.glow) * (1 - 0.84 ** dt);
    if (k > n - 0.24 && this.body.onGround) this.go('lose');
  }
  /** ลอยอยู่แล้วเอื้อมถึงดาว = คว้าได้ */
  reach() {
    if (this.body.onGround || !this.leapt) return;
    const s = this.starOn(this.a, this.v, this.mob.pose);
    if (!within(...s, this.body.y)) return;
    this.ok = true; this.freeze = 5; this.flash = { x: this.wx(s[0]), y: s[1], f0: this.f };
    this.star = { mode: 'won', t: 0, from: s }; this.a0 = this.a; this.v0 = this.v; this.cat.mood = 'happy';
    this.say('hopeStar', 1); this.leaf(this.wx(s[0]), s[1], 6); this.go('win');
  }
  runOn(from, raw) { const k = clamp((this.pf - from) / 34); this.cam += ease(k) * RUN * raw; return k >= 1; }
  finish() { this.ph = 'done'; this.cat.mood = ''; this.cat.scared = 0; this.cat.hop = 0; this.o.onEnd?.(this.ok); }
  /** จุดที่น้องถือดาว */
  catHand() { return [CAT_X + 47, this.body.y - 50 - this.cat.hop]; }

  win(dt, raw) {
    const f = this.pf, at = (n) => f - dt < n && f >= n;
    this.star.t += dt; this.glow = Math.max(0, this.glow - 0.04 * dt);
    if (at(0.01)) this.pose('shock');
    // เถาเสียจังหวะ: ค่อย ๆ หมดแรงแต่สั่นหลุดจังหวะ
    const old = this.a, d = Math.exp(-f * 0.018);
    this.a = this.a0 * d * Math.cos(f * 0.05) + 0.07 * Math.sin(f * 0.34) * d + 0.04 * Math.sin(f * 0.13); this.v = (this.a - old) / dt;
    if (at(7)) { this.talk('mob', 'oops'); this.say('startle'); }
    if (at(46)) { this.flee = this.mobAt(); this.pose('flee'); this.kick = 0; this.say('swish'); }
    if (at(82)) { this.pose('hide'); this.shake = 1; this.leaf(this.wx(VINE.bush), G - 74, 12, 1.2); this.say('bananaRustle', 0.08); this.away = true; }
    if (at(46)) { this.o.onStar?.(); this.popAt = this.f; this.say('jingle'); this.talk('cat', 'yay'); }
    if (at(96)) { this.star = { mode: 'got', t: 0 }; this.hopAt = f; }
    this.cat.hop = this.body.onGround && f > 60 && f < 84 ? Math.sin(((f - 60) / 24) * Math.PI) * 13 : 0;
    if (f >= 112 && this.runOn(112, raw)) this.finish();
  }
  lose(dt, raw) {
    const f = this.pf, at = (n) => f - dt < n && f >= n;
    if (at(0.01)) { this.a0 = this.a; this.v0 = this.v; this.glow = 0; this.ok = false; }
    // ผ่อนแรงโหนลงต่อจากความเร็วเดิม แล้วหัวเราะ
    const old = this.a, d = Math.exp(-f * 0.02);
    this.a = d * (this.a0 * Math.cos(this.w * f) + (this.v0 / this.w + this.a0 * 0.02 / this.w) * Math.sin(this.w * f)); this.v = (this.a - old) / dt;
    if (at(16)) { this.pose('laugh'); this.talk('mob', 'bye'); this.say('bananaChuckle'); }
    if (at(52)) this.say('bananaChuckle');
    if (at(30)) this.cat.mood = 'sad';
    if (at(88)) { this.pose('away'); this.say('swish'); this.leaf(this.wx(VINE.pivot[0]), 20, 8); }
    if (f > 88) { const k = clamp((f - 88) / 46); this.lift = 330 * k * k; this.a += 0.3 * Math.sin(k * 2.2) * k; }
    if (at(112)) { this.say('bananaRustle', 0.07); this.leaf(this.wx(VINE.pivot[0] + 40), 10, 10); }
    if (at(134)) { this.star = { mode: 'gone' }; this.away = true; }
    if (at(116)) { this.popAt = this.f; this.talk('cat', 'sad'); }
    if (f >= 176 && this.runOn(176, raw)) this.finish();
  }
  /** เท้าของลูกสมุนตอนห้อยอยู่ (จุดเริ่มกระโดดหนี) */
  mobAt() { const h = hold(this.a, this.v, this.lift); return [h.x - Math.sin(h.rot) * MINION_H, h.y + Math.cos(h.rot) * MINION_H, h.rot]; }
  get popping() { return this.popAt != null && this.f - this.popAt < 96; }

  // ═════════ วาด ═════════
  /** ก่อนตัวน้อง: เถา ลูกสมุน พุ่มไม้ ดาว · cam = กล้องนับจากจุดเริ่มฉาก */
  draw(ctx, cam = this.cam) {
    const c = ctx, off = VINE_RUNIN - cam, time = this.f / 60, st = this.star, m = this.mob;
    if (off < -W - 200) return;
    const h = hold(this.a, this.v, this.lift), on = ['grip'].includes(SWING_POSES[m.pose].hold), bx = VINE.bush + off;
    // เงาบนหญ้า ตามตัวที่โหน
    if (on || m.pose === 'leap' || m.pose === 'pop' || m.pose === 'flee') { const x = (on ? h.x : this.fly()[0]) + off, y = on ? h.y + MINION_H : this.fly()[1], k = clamp(1 - (G - y) / 330, 0.25); c.fillStyle = `rgba(20,70,40,${0.2 * k})`; c.beginPath(); c.ellipse(x, G + 4, 46 * k, 6 * k, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(off, 0); drawVine(c, VINE.pivot[0], VINE.pivot[1] - this.lift, h.x, h.y, this.v, on ? 46 : 26, this.f); c.restore();
    const pop = m.pose === 'pop' || m.pose === 'flee' || m.pose === 'hide'; if (pop) { c.save(); c.beginPath(); c.rect(-50, -400, W + 100, G + 396); c.clip(); }      // เท้าไม่โผล่ใต้พุ่ม
    if (m.pose === 'hide' && !this.away) {                       // โผล่แค่ขั้วกับตาตอนพุ่มสั่น
      const peek = clamp((this.f - T.shake) / 16) * (0.6 + 0.4 * Math.sin(this.f * 0.2)); drawSwingMinion(c, 'hide', bx, G + 22 - 34 * peek, { t: time, rot: 0.05 * Math.sin(this.f * 0.7) * this.shake });
    } else if (m.pose === 'pop' || m.pose === 'leap' || m.pose === 'flee') {
      const [x, y, rot, sq] = this.fly(); drawSwingMinion(c, m.pose, x + off, y, { t: time, rot, arm: 14 * Math.sin(this.f * 0.5), sx: 1 - sq, sy: 1 + sq });
    } else if (on) {
      const hop = m.since < 10 ? Math.sin((m.since / 10) * Math.PI) * 0.07 : 0, glee = m.pose === 'laugh' || m.pose === 'tease' ? 0.045 * Math.abs(Math.sin(this.f * 0.28)) : 0, scare = m.pose === 'shock' ? Math.sin(this.f * 1.5) * 0.08 : 0;
      if (st.mode === 'held') this.aura(c, off, time);
      drawSwingMinion(c, m.pose, h.x + off, h.y - 6, { t: time, rot: h.rot + scare, arm: clamp(this.v * 900, -22, 22) + (m.pose === 'shock' ? 20 * Math.sin(this.f * 0.9) : 0), sx: 1 + hop * 0.6 - glee * 0.5, sy: 1 - hop + glee });
    }
    if (pop) c.restore();
    // ดาว
    if (st.mode === 'fall') { const [x, y] = this.hook(); drawHopeStarFall(c, x + off, y, (st.t * HOPE_FALL.T) / (T.stuck - T.star), time, 3, VINE.star); }
    else if (st.mode === 'stuck') { const [x, y] = this.hook(); drawHopeStar(c, x + off, y, VINE.star, time, { bob: false }); }
    else if (st.mode === 'held') { const [x, y, r] = this.heldAt(); drawHopeStar(c, x + off, y, r, time, { bob: false, fx: false }); }
    drawUnder(c, 'bush0', bx, G + 5, 1.1, false, this.shake * 0.1 * Math.sin(this.f * 1.1));
    for (const l of this.leaves) {
      c.globalAlpha = clamp((l.life - l.t) / 24); c.save(); c.translate(l.x - cam, l.y); c.rotate(l.r + Math.sin(l.t * 0.09) * 0.7); c.fillStyle = l.c;
      c.beginPath(); c.moveTo(-l.s * 1.7, 0); c.quadraticCurveTo(0, -l.s, l.s * 1.7, 0); c.quadraticCurveTo(0, l.s, -l.s * 1.7, 0); c.fill(); c.restore();
    }
    c.globalAlpha = 1;
  }
  /** ลูกสมุนตอนลอย [x, เท้า y, เอียง, ยืด]: พุ่ม → เถา · เถา → พุ่ม */
  fly() {
    if (this.mob.pose === 'flee') {
      const [x0, y0, r0] = this.flee, k = clamp((this.pf - 46) / 36); return [x0 + (VINE.bush - x0) * k, y0 + (G + 10 - y0) * k * k - Math.sin(k * Math.PI) * 54, r0 * (1 - k) + 0.5 * Math.sin(k * Math.PI), 0.06 * Math.sin(k * TAU)];
    }
    const h = hold(this.a, 0, this.lift), k = clamp((this.f - T.pop) / (T.grab - T.pop)), e = 1 - (1 - k) ** 1.5;
    return [VINE.bush + (h.x - VINE.bush) * k, G + 8 + (h.y + MINION_H - 6 - G - 8) * e - Math.sin(k * Math.PI) * 40, -0.42 * Math.sin(k * Math.PI), 0.12 * Math.cos(k * Math.PI)];
  }
  /** ดาวในมือลูกสมุน [x, y, รัศมี] (ช่วงคว้า: จากง่ามเถาเข้ามือ) */
  heldAt() {
    const s = this.starOn(this.a, this.v, this.mob.pose, this.lift), st = this.star, k = st.from ? ease(clamp((st.t - 4) / 12)) : 1;
    return [k < 1 ? st.from[0] + (s[0] - st.from[0]) * k : s[0], (k < 1 ? st.from[1] + (s[1] - st.from[1]) * k : s[1]) - 6, VINE.star * (1 + 0.16 * this.glow)];
  }
  /** แสงรอบดาว: ปกติบาง ๆ · เข้าระยะกระโดด = สว่างขึ้นเล็กน้อย (ตัวบอกจังหวะเพียงอย่างเดียว) */
  aura(c, off, time) {
    const [x, y, r] = this.heldAt(), g = this.glow, R = r * (2.3 + 1.1 * g + 0.12 * Math.sin(time * 7) * g), q = c.createRadialGradient(x + off, y, 2, x + off, y, R);
    q.addColorStop(0, `rgba(255,250,200,${0.5 + 0.45 * g})`); q.addColorStop(0.45, `rgba(255,226,120,${0.24 + 0.4 * g})`); q.addColorStop(1, 'rgba(255,214,90,0)');
    c.fillStyle = q; c.beginPath(); c.arc(x + off, y, R, 0, TAU); c.fill();
  }

  /** หลังตัวน้อง: ดาวที่คว้าได้ กล่องคำพูด ป้าย */
  drawFront(ctx, cam = this.cam) {
    const c = ctx, st = this.star, time = this.f / 60, off = VINE_RUNIN - cam;
    if (st.mode === 'won') {
      const [x, y] = this.catHand(), k = ease(clamp(st.t / 9)), z = 1 - ease(clamp((st.t - 74) / 18));
      if (z > 0.02) drawHopeStar(c, st.from[0] + (x - st.from[0]) * k, st.from[1] + (y - st.from[1]) * k, VINE.star * z, time, { bob: false });
    }
    if (this.flash) { const k = (this.f - this.flash.f0) / 26; if (k < 1) drawHopeStarBurst(c, this.flash.x - cam, this.flash.y, k, 18); }
    for (const q of this.talks) this.drawTalk(c, q, off);
    if (this.ph === 'play' && this.pf < this.T * 1.05) { const k = clamp(this.pf / 14); this.banner(c, 'รอดาวเข้ามาใกล้ แล้วกดกระโดด!', 372, clamp(k * 2) * clamp((this.T * 1.05 - this.pf) / 14), 'plum', back(k)); }
    if (this.popping) { const k = (this.f - this.popAt) / 96; this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ลูกสมุนโหนหนีไปแล้ว…', 372 - 6 * out(clamp(k * 5)), clamp(k * 9) * clamp((1 - k) * 5), this.ok ? 'gold' : 'plum'); }
  }
  drawTalk(c, q, off) {
    const text = VINE_LINES[q.key]; if (!text) return;       // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), w = cloudWidth(c, text) / 2 + 12; let x, y, tx, ty;
    if (q.who === 'cat') { tx = CAT_X - 12; ty = this.body.y - 104 - this.cat.hop; x = tx - 6; y = ty - 60; }
    else { const h = hold(this.a, this.v, this.lift), fly = this.mob.pose === 'flee' ? this.fly() : null; tx = (fly ? fly[0] : h.x - Math.sin(h.rot) * 34) + off + 26; ty = fly ? fly[1] - 58 : h.y + 32; x = tx + 30 + w; y = ty - 34; }
    drawCloudTalk(c, { text, x: clamp(x, w + 12, W - w - 12), y: Math.max(48, y), tx, ty, k: back(a) * ease(z), tone: q.who === 'cat' ? 'cat' : 'tree', t: this.f });
  }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.translate(W / 2, y); c.scale(s, s); c.font = '700 22px Mali, Mitr, sans-serif';
    jelly(c, c.measureText(text).width + 54, 42, tone); label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}

/** เถาวัลย์เส้นที่โหน: เส้นหนาขอบเข้ม โค้งตามแรงเหวี่ยง ปลายม้วนงอ มีใบสลับข้าง */
export function drawVine(c, x0, y0, x1, y1, v, tail, f) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, bow = clamp(v * 900, -26, 26) + 3 * Math.sin(f * 0.04);
  const at = (t) => { const b = Math.sin(t * Math.PI) * bow; return [x0 + ux * L * t + nx * b, y0 + uy * L * t + ny * b]; };
  const curl = clamp(-v * 700, -14, 14) + 5;
  const line = (d = 0) => {
    c.beginPath(); c.moveTo(x0 + d, y0); for (let i = 1; i <= 20; i++) { const [x, y] = at(i / 20); c.lineTo(x + d, y); }
    c.bezierCurveTo(x1 + ux * tail * 0.5 + d, y1 + uy * tail * 0.5, x1 + ux * tail + curl + d, y1 + uy * tail, x1 + ux * tail * 0.92 + curl + 10 + d, y1 + uy * tail * 0.72);
  };
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col, d] of [[10, '#1F5B35', 0], [6.6, '#4C9A3E', 0], [2, '#B4E070', -1.4]]) { c.lineWidth = w; c.strokeStyle = col; line(d); c.stroke(); }
  for (let i = 0; i < 9; i++) {
    const t = 0.16 + i * 0.09, [x, y] = at(t), s = i % 2 ? 1 : -1, r = Math.atan2(uy, ux) - s * (0.95 + 0.12 * Math.sin(f * 0.06 + i * 1.7)), z = 12 + (i * 5) % 4;
    c.save(); c.translate(x + nx * s * -2, y); c.rotate(r); c.lineWidth = 2; c.strokeStyle = '#1F5B35'; c.fillStyle = i % 3 ? '#6CBF4B' : '#8FD45A';
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(z * 0.5, -z * 0.75, z * 1.3, -z * 0.6, z * 1.75, 0); c.bezierCurveTo(z * 1.3, z * 0.6, z * 0.5, z * 0.75, 0, 0); c.fill(); c.stroke();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(224,250,170,.85)'; c.beginPath(); c.moveTo(z * 0.25, 0); c.lineTo(z * 1.35, 0); c.stroke(); c.restore();
  }
}
