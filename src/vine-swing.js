/**
 * มินิเกม "เจ้ากล้วยจอมซนแห่งเถาวัลย์" — ด่าน 2 ของผจญภัยรายสัปดาห์ (ผู้ใช้ออกแบบเรื่องเอง 28 ธ.ค. 2026)
 *
 *   น้องวิ่งอยู่ ดาวลอยลงมาจากฟ้าไปติดเถาวัลย์ → พุ่มไม้สั่น ลูกสมุนกระโดดออกมาคว้าเถา แย่งดาว หันมายิ้มเยาะ
 *   → เถียงกันสองคน (บทใน vine-setup.js) → ลูกสมุนแกว่งเถาไปมาเร็ว ๆ ถือดาวตลอด น้องทำหน้ากวน ๆ โมโหนิด ๆ
 *
 * วิธีเล่น (ผู้ใช้เปลี่ยนใหม่ 2 ม.ค. 2027 — เดิมกดกระโดดตอนดาวเข้ามาใกล้ และเคยห้ามมีแถบจับจังหวะ):
 *   แถบโค้งขึ้นมา กล้วยวิ่งไปมาบนหลอด กดให้หยุดในช่องแดง · ลูกสมุนแกว่งอยู่ตลอดไม่หยุดรอ
 *   → ตรง: น้องย่อตัว กระโดดไปตะครุบดาวจากตัวลูกสมุนจริง ๆ (เลือกจังหวะที่ดาวแกว่งมาถึงพอดี) มันตกใจ หนีเข้าพุ่ม
 *   → พลาดได้ตามจำนวน misses และมีเวลา time วินาที · พลาดเกินหรือหมดเวลา = มันหัวเราะ โหนหนีขึ้นยอดไม้พร้อมดาว ไม่เสียหัวใจ
 *
 * ช่วงเปิดเรื่องกับตอนจบเดินด้วย rate และหยุดรอให้อ่านบทจบ (WAIT) · ช่วงเล่นเดินเวลาจริง (การกระโดดเป็นฟิสิกส์เดียวกับเกม)
 * body = ตัวน้องจากหน้าที่เรียก { y, onGround, jump(), boost(vy), step(speed, dt) } — หน้าแล็บกับเกมใช้ Player ตัวจริงทั้งคู่
 */
import { drawLaunch, loadThief, starInHand } from './render/minions/vine-thief.js';
import { drawVine } from './render/thief-vine.js';
import { drawTimingArc } from './render/timing-arc.js';
import { heartOf, ON_VINE, ThiefAct } from './vine-thief.js';
import { drawHopeStar, drawHopeStarBurst, drawHopeStarFall, HOPE_FALL, starPath } from './render/hope-star.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { jelly, label, timeBar } from './render/mini-banner.js';
import { drawUnder } from './render/jungle-art.js';
import { VINE_LINES, VINE_RUNIN, VINE_SLOW, VINE_SPEED, vineLineLife } from './vine-setup.js';
import { talking, unread } from './banana-lines.js';
import { BODY, GROUND_Y, PHYSICS, PLAYER_X, SPEED, VIEW } from './config.js';

const TAU = Math.PI * 2, W = VIEW.W, G = GROUND_Y, RUN = SPEED.run, CAT_X = PLAYER_X + BODY.standW / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, out = (k) => 1 - (1 - k) ** 3, back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** ผังบนจอตอนกล้องหยุดแล้ว */
export const VINE = {
  pivot: [469, -150],           // จุดแขวนเถา อยู่เหนือขอบบน (iPad เห็นสูงขึ้นไปอีก 135)
  len: 349, angle: 0.56,        // ยาวถึงมือลูกสมุน · โหนกว้างสุดข้างละกี่เรเดียน
  bush: 800,                    // พุ่มไม้ที่ลูกสมุนซ่อน
  star: 16,
  paw: [47, -50],               // อุ้งเท้าหน้าของน้อง เทียบกลางตัว/เท้า (จุดที่คว้าและถือดาว)
  rest: 40,                     // กดพลาดแล้วกดใหม่ได้ในกี่เฟรม (กันกดซ้ำโดยไม่ตั้งใจ)
  slack: 0.025,                 // เผื่อให้ริมช่องแดงข้างละกี่ส่วนของหลอด: เห็นกล้วยแตะช่องแดงแล้วต้องนับว่าโดน
};
/** จังหวะช่วงเปิดเรื่อง (เฟรมของเรื่อง) */
export const VINE_T = {
  star: 14, stuck: 82, slow: VINE_SLOW,                // ดาวลอยลง → ติดเถา · น้องชะลอแล้วหยุด
  shake: 112, pop: 146, grab: 174, snatch: 200,        // พุ่มสั่น · กระโดดออก · จับเถา · คว้าดาว
  tease: 222, mine: 246, bleh: 272, back: 296, never: 326,    // เถียงกัน: เห็นก่อนเน้อ · ของฉัน · แบร่! · น้องทวง · ไม่คืน
  pull: 352, play: 388,                                // ไกวไปตั้งต้นฝั่งขวา → เริ่มแกว่ง
};
const T = VINE_T;
const BAR_IN = 34;                    // แกว่งให้ดูก่อนกี่เฟรมแถบจึงขึ้น
/** จุดที่เนื้อเรื่องรอให้อ่านประโยคก่อนหน้าจบก่อนเกิดเหตุการณ์เฟรมถัดไป (ตัวละครยังขยับอยู่ ไม่ค้างแข็ง) */
const WAIT = { intro: [T.shake, T.mine, T.bleh, T.back, T.never, T.pull] };          // ตอนจบรอที่ this.end
/** grr = โมโหนิด ๆ ตอนทวงดาว · smug = กวน ๆ จ้องจะเอาคืน · leap = ตอนพุ่งไปตะครุบ */
export const VINE_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' }, grr: { eye: 'halfAwake', mouth: 'sulky' }, smug: { eye: 'halfAwake', mouth: 'mischievous' }, leap: { eye: 'halfAwake', mouth: 'happy' } };

const camAt = (f) => { const [a, b] = T.slow, k = clamp((f - a) / (b - a)); return RUN * (Math.min(f, a) + (b - a) * (k - k * k * k + k ** 4 / 2)); };

/** มือที่จับเถา + มุมเอียงของตัว เมื่อเถาทำมุม a (ขวาเป็นบวก) กำลังเปลี่ยน v ต่อเฟรม */
function hold(a, v = 0, lift = 0) { const [px, py] = VINE.pivot; return { x: px + VINE.len * Math.sin(a), y: py - lift + VINE.len * Math.cos(a), rot: -a * 0.5 + v * 6 }; }          // เถาหักที่มือ ตัวจึงเอียงน้อยกว่าเถา

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class VineSwing {
  /** o: { body, seed, rate, period, sweep, zone, misses, time, sound(name), onStar(), onEnd(ok) } */
  constructor(o = {}) {
    this.o = { ...VINE_SPEED, ...o };
    this.body = o.body; this.fx = rng((o.seed ?? 7) * 31 + 5);
    this.f = 0; this.ph = 'intro'; this.pf = 0; this.cam = 0;
    this.cue = 0;                        // นาฬิกาเนื้อเรื่องช่วงเปิด หยุดรอคนอ่านได้ (WAIT)
    this.walk = 0;                       // นาฬิกากล้อง เดินตลอด: รออ่านบทอยู่ น้องก็ยังค่อย ๆ หยุดนุ่ม ๆ
    this.sw = 0;                         // นาฬิกาการแกว่ง เดินต่อเนื่องตั้งแต่เริ่มเล่นจนโดนตะครุบ
    this.star = { mode: 'none' };        // none → fall → stuck → toss → held → won → got (หรือ gone ไปกับลูกสมุน)
    this.mob = new ThiefAct();
    this.a = 0; this.v = 0; this.lift = 0; this.kick = 0; this.glow = 0; this.shake = 0;
    this.leaves = []; this.talks = []; this.puffs = [];
    this.miss = 0; this.ok = null;
    this.left = this.o.time * 60;        // เวลาที่เหลือ (เฟรมของเวลาจริง) เริ่มนับเมื่อแถบขึ้นครบแล้ว
    this.exit = 0; this.end = 0;         // ตอนจบ: ลูกสมุนเริ่มหนีที่เฟรมไหน · น้องออกวิ่งต่อที่เฟรมไหน (ตั้งใน go)
    this.cat = { speedK: 1, stand: false, mood: '', scared: 0, hop: 0, dx: 0, squat: 0, lean: 0 };
    this.T = this.o.period * 60; this.w = TAU / this.T;
    const mid = 0.3 + 0.1 * this.fx();          // แถบจับจังหวะ (render/timing-arc.js) · ช่องแดงแรกอยู่ค่อนซ้ายตามแบบของผู้ใช้
    this.bar = { k: 0, t: 0, u: 0, way: 1, mid, to: mid, zone: this.o.zone, lock: 0, still: false, hit: 0, miss: 0, left: this.o.misses, total: this.o.misses, text: '', tone: 'plum' };
    loadThief();
  }
  say(name, ...a) { this.o.sound?.(name, ...a); }
  /** who พูดบท key · คนเดิมพูดต่อ: กล่องเก่าหุบก่อน กล่องใหม่ค่อยเด้ง */
  talk(who, key) { const old = this.talks.some((q) => q.who === who && q.life - q.t > 1 && VINE_LINES[q.key]); this.hush(who); this.talks.push({ who, key, t: old ? -7 : 0, ...vineLineLife(key) }); }
  hush(who) { for (const q of this.talks) if (!who || q.who === who) q.life = Math.min(q.life, q.t + 7); }
  pose(p) { this.mob.set(p); }

  // ── การแกว่ง ──
  swing(t) { return [VINE.angle * Math.cos(this.w * t), -VINE.angle * this.w * Math.sin(this.w * t)]; }
  /** ท่าตอนโหน: ขาไปซ้าย / ขาไปขวา (ใช้ทั้งวาดและคิดตำแหน่งมือ) */
  static side(v) { return v < 0 ? 'left' : 'right'; }
  starOn(a, v, lift = 0, up = 0) { const h = hold(a, v, lift), [x, y] = starInHand(h.rot, up); return [h.x + x, h.y + y]; }

  // ── กดให้ตรงช่องแดง ──
  /** กล้วยบนหลอดอยู่ในช่องแดงตอนนี้ไหม · extra = ต้องลึกเข้าไปอีกเท่าไหร่ (หน้าแล็บเล่นให้เอง) */
  inZone(extra = 0) { const b = this.bar; return Math.abs(b.u - b.mid) <= b.zone / 2 + VINE.slack - extra; }
  get canPress() { const b = this.bar; return this.ph === 'play' && b.k >= 1 && b.lock <= 0 && !this.over; }
  /** ปุ่มกระโดดของเกม หรือแตะที่ไหนก็ได้บนฉาก */
  jump() { return this.press(); }
  press() {
    if (!this.canPress) return false; const b = this.bar; b.still = true;
    if (this.inZone()) { b.hit = 0.001; b.text = 'ตรงเป๊ะ!'; b.tone = 'gold'; this.say('bananaSparkle'); this.aimLeap(); this.go('leap'); return true; }
    this.miss++; b.left = Math.max(0, this.o.misses - this.miss); const last = this.miss > this.o.misses;
    this.flub(last ? 'อดได้ดาวแล้ว…' : b.left ? `พลาดได้อีก ${b.left} ครั้ง` : 'ห้ามพลาดแล้วนะ!', last);
    if (!last && !b.left) this.talk('mob', 'last');
    return true;
  }
  /** พลาด: แถบสั่น ลูกสมุนเยาะ น้องหน้าจ๋อย · over = จบแล้ว ไม่ได้ดาว */
  flub(text, over) {
    const b = this.bar; b.text = text; b.tone = 'plum'; b.miss = 0.001; b.lock = VINE.rest; b.still = true; this.jeer = 46; this.sulk = 34;
    this.mob.hit(-0.03); this.say('hopeMiss'); this.say('bananaChuckle');
    if (over) { this.over = 0.001; this.hush('mob'); }
  }
  /** นับถอยหลัง (ผู้ใช้ 2 ม.ค. 2027) · หมดเวลา = ลูกสมุนได้ดาวไป */
  countdown(dt) {
    const was = Math.ceil(this.left / 60); this.left = Math.max(0, this.left - dt);
    const s = Math.ceil(this.left / 60); if (s !== was && s < 5 && s > 0) this.say('pat');
    if (!this.left) this.flub('หมดเวลาแล้ว!', true);
  }
  /** แถบจับจังหวะเดินเอง: โผล่ วิ่งไปมา หยุดตอนกด แล้วช่องแดงย้ายที่หลังพลาด */
  barStep(dt) {
    const b = this.bar, show = (this.ph === 'play' && this.pf > BAR_IN && !(this.over > 30)) || (this.ph === 'leap' && this.pf < 26);
    b.k = clamp(b.k + (show ? dt / 18 : -dt / 12)); if (b.hit) b.hit = Math.min(1, b.hit + dt / 26); if (b.miss) { b.miss += dt / 26; if (b.miss >= 1) b.miss = 0; }
    if (!b.text) b.text = 'กดตอนกล้วยเข้าช่องแดง!';
    if (b.lock > 0) {
      b.lock = Math.max(0, b.lock - dt);
      if (b.still && b.lock < VINE.rest - 20 && !this.over) { b.still = false; this.moveZone(); }
    }
    b.mid += (b.to - b.mid) * (1 - 0.84 ** dt);
    if (b.k >= 1 && !b.still) { b.t += dt / (this.o.sweep * 60); const x = b.t % 2, q = x < 1 ? x : 2 - x; b.way = x < 1 ? 1 : -1; b.u = mix(q, ease(q), 0.3); }          // เกือบคงที่ ผ่อนที่ปลายนิดเดียว
  }
  /** ช่องแดงย้ายไปที่ใหม่ ห่างจากที่เดิมและไม่ทับตัวกล้วยพอดี · บางตำแหน่งไม่มีที่ไหนเข้าเงื่อนไขครบ จึงสุ่มจำนวนจำกัดแล้วเอาที่ดีที่สุด (ห้ามวนหาไม่รู้จบ เกมจะค้าง) */
  moveZone() {
    const b = this.bar, edge = b.zone / 2 + 0.07; let best = -1;
    for (let i = 0; i < 16 && best < 1; i++) { const to = edge + (1 - edge * 2) * this.fx(), fit = Math.min(Math.abs(to - b.mid) / 0.22, Math.abs(to - b.u) / (b.zone / 2 + 0.1)); if (fit > best) { best = fit; b.to = to; } }
  }
  /** เลือกจังหวะกระโดด: ดาวแกว่งมาอยู่ตรงที่อุ้งเท้าจะไปถึงพอดีตอนขาลง (กระโดดแรงเดียวกับในเกม) → { n คว้าที่เฟรมไหน, at กระโดดเฟรมไหน, K ลอยกี่เฟรม, dx ไปข้างหน้าเท่าไหร่ } */
  aimLeap() {
    const drop = (h) => { let y = 0, vy = PHYSICS.jumpV; for (let k = 1; k < 60; k++) { vy += PHYSICS.gravity; y += vy; if (vy > 0 && y >= -h) return k; } return 30; };
    this.leap = null;
    for (let n = 36; n < 260 && !this.leap; n++) { const [a, v] = this.swing(this.sw + n), [x, y] = this.starOn(a, v), dx = x - CAT_X - VINE.paw[0], h = G + VINE.paw[1] - y; if (dx < 70 || dx > 168 || h < 44 || h > 106) continue; const K = drop(h); if (n - K >= 14) this.leap = { n, at: n - K, K, dx }; }
    this.leap ??= { n: 60, at: 34, K: 26, dx: 120 };
  }

  // ── เดินเวลา ──
  step(dt = 1) { for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left)); }
  tick(raw) {
    const story = this.ph === 'intro' ? 1 - (1 - this.o.rate) * ease(clamp((this.cue - 20) / 40)) * ease(clamp((T.play - this.cue) / 20)) : this.ph === 'win' || this.ph === 'lose' ? this.o.rate : 1;
    const dt = raw * story * (this.freeze > 0 ? 0.12 : 1);
    if (this.freeze > 0) this.freeze -= raw;
    this.f += dt; this.walk += dt; const key = this.ph === 'intro' ? 'cue' : 'pf', was = this[key];
    if (!(unread(this.talks) && (WAIT[this.ph] || [this.end]).some((n) => was < n && was + dt >= n))) this[key] += dt;
    const now = this[key], at = (n) => was < n && now >= n, cam = this.cam, dx = this.cat.dx;
    if (this.ph === 'intro') this.intro(now, at, dt);
    else if (this.ph === 'play') this.play(dt);
    else if (this.ph === 'leap') this.pounce(now, at, dt);
    else if (this.ph === 'win') this.win(now, at, dt, raw);
    else if (this.ph === 'lose') this.lose(now, at, dt, raw);
    else this.cam += RUN * raw;
    this.barStep(dt);
    this.mob.step(dt, { a: this.a, v: this.v * Math.min(1, this.o.period / 2.7), play: this.ph === 'play' || this.ph === 'leap', eye: this.star.mode === 'toss' ? this.gaze() : null });          // แกว่งเร็วขึ้น แต่ปลายเปลือกยังพลิ้วในช่วงที่ภาพออกแบบไว้
    this.cat.speedK = (this.cam - cam + this.cat.dx - dx) / (RUN * raw); this.cat.stand = this.body.onGround && Math.abs(this.cat.speedK) < 0.03;
    const air = !this.body.onGround;
    this.body.step(Math.abs(this.cat.speedK) * RUN, raw * (this.freeze > 0 ? 0.12 : 1));
    if (air && this.body.onGround) { this.say('land'); this.cat.lean = 0; }
    this.shake = Math.max(0, this.shake - 0.03 * dt); this.kick *= 0.95 ** dt;
    for (const l of this.leaves) { l.t += dt; l.vy = Math.min(1.2, l.vy + 0.1 * dt); l.vx *= 0.97 ** dt; l.x += (l.vx + Math.sin(l.t * 0.09) * 0.8) * dt; l.y = Math.min(G + 2, l.y + l.vy * dt); l.r += l.vr * dt; }
    for (const q of this.talks) q.t += raw; for (const q of this.puffs) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.93 ** dt; }
    this.leaves = this.leaves.filter((l) => l.t < l.life); this.talks = this.talks.filter(talking); this.puffs = this.puffs.filter((q) => q.t < q.life);
  }
  /** น้องพ่นลมฟึดฟัด (พิกัดเทียบกลางตัว/เท้า) */
  puff() { for (let i = 0; i < 3; i++) this.puffs.push({ x: 33 + i * 3, y: -60 - i * 5, vx: 1.5 + i * 0.35, vy: -0.1 - i * 0.2, t: -i * 3, life: 30 + i * 5, r: 5.2 - i }); }
  leaf(x, y, n, power = 1) {
    for (let i = 0; i < n; i++) { const r = this.fx; this.leaves.push({ x: x + (r() - 0.5) * 70, y: y + (r() - 0.5) * 20, vx: (r() - 0.5) * 5 * power, vy: (-1.2 - r() * 2.6) * power, r: r() * TAU, vr: (r() - 0.5) * 0.16, t: r() * 30, life: 80 + r() * 40, s: 3.6 + r() * 3, c: ['#9BD45A', '#5DB04A', '#3E9447'][Math.floor(r() * 3)] }); }
  }
  /** จุดบนจอ → พิกัดฉาก (ใบไม้ปลิวอยู่กับที่ในโลก) */
  wx(x) { return x + VINE_RUNIN; }

  intro(f, at, dt) {
    this.cam = camAt(this.walk);
    const sway = 0.035 * Math.sin(this.f * 0.05);
    if (at(T.star)) { this.star = { mode: 'fall', t: 0 }; this.say('hopeStarDrop'); }
    if (this.star.mode === 'fall') this.star.t = f - T.star;
    if (at(T.star + 34)) this.cat.mood = 'happy';
    if (at(T.stuck)) { this.star = { mode: 'stuck' }; this.kick = 0.1; this.kickAt = this.f; this.say('bananaRustle', 0.06); this.leaf(this.wx(VINE.pivot[0]), 150, 5, 0.6); }
    if (at(T.stuck + 10)) this.talk('cat', 'stuck');
    // ── พุ่มไม้สั่น → กระโดดออกมาคว้าเถา ──
    if (f > T.shake && f < T.pop) { this.shake = 1; if (Math.floor(f / 8) !== Math.floor((f - dt) / 8)) { this.leaf(this.wx(VINE.bush), G - 74, 1, 0.8); this.say('bananaRustle', 0.05); } }
    if (at(T.shake + 12)) { this.cat.mood = 'hurt'; this.say('huh'); }
    if (at(T.pop)) { this.pose('pop'); this.shake = 1; this.leaf(this.wx(VINE.bush), G - 80, 12, 1.3); this.say('bubblePop'); this.say('swish'); }
    if (at(T.pop + 13)) this.pose('leap');
    // คว้าเถาจนเถากระตุก ดาวกระเด็นลอยข้ามหัว → รับไว้ในมืออีกข้าง
    if (at(T.grab)) { this.star = { mode: 'toss', t: 0, from: this.hook() }; this.pose('hang'); this.mob.hit(0.045, -0.12); this.kick = -0.2; this.kickAt = this.f; this.say('bananaGrabCatch'); this.leaf(this.wx(VINE.pivot[0]), 120, 6); }
    if (at(T.snatch)) { this.pose('snatch'); this.mob.hit(-0.03); this.star = { mode: 'held', t: 0 }; this.say('swish'); }
    if (this.star.mode === 'toss' || this.star.mode === 'held') this.star.t += dt;
    // ── เถียงกัน (บทของผู้ใช้ 2 ม.ค. 2027) ──
    if (at(T.tease)) { this.pose('hang'); this.mob.hit(-0.02); this.cat.mood = 'hurt'; this.talk('mob', 'saw'); this.say('huh'); }
    if (at(T.mine)) { this.pose('tease'); this.mob.hit(-0.03); this.talk('mob', 'mine'); this.say('bananaChuckle'); }
    if (at(T.bleh)) { this.pose('bleh'); this.mob.hit(-0.045, 0.1); this.talk('mob', 'bleh'); this.say('bubblePop'); }
    if (at(T.back)) { this.hush('mob'); this.pose('tease'); this.cat.mood = 'grr'; this.hopAt = f; this.talk('cat', 'back'); this.say('mew'); this.puff(); }
    if (at(T.never)) { this.pose('laugh'); this.mob.hit(-0.03); this.talk('mob', 'never'); this.say('bananaChuckle'); }
    this.cat.hop = this.hopAt && f > this.hopAt ? Math.max(0, Math.sin(clamp((f - this.hopAt) / 20) * Math.PI)) * 11 : 0;
    if (at(T.pull)) { this.hush(); this.pose('right'); this.cat.mood = 'smug'; this.puff(); this.say('swish'); }
    this.cat.scared = clamp((f - T.pop) / 6) * clamp((T.tease + 18 - f) / 16);
    const old = this.a, q = clamp((f - T.pull) / (T.play - T.pull));
    this.a = (sway + this.wobble()) * (1 - ease(q)) + VINE.angle * ease(q);     // ไกวไปตั้งต้นขวาสุด ความเร็วเป็นศูนย์พอดีตอนเริ่มโหน
    this.v = (this.a - old) / dt;
    if (f >= T.play) this.go('play');
  }
  wobble(f = this.f) { return this.kick * Math.cos((f - (this.kickAt ?? f)) * 0.16 + Math.PI / 2); }
  hook() { const h = hold(this.a, 0, this.lift); return [h.x - 4, h.y + 8]; }      // ง่ามปลายเถาที่ดาวติดอยู่
  /** ดาวที่กระเด็นลอยข้ามหัวลงมือ [x, y] */
  tossAt() { const st = this.star, k = clamp(st.t / (T.snatch - T.grab)), s = this.starOn(this.a, this.v, 0, this.mob.up); return [st.from[0] + (s[0] - st.from[0]) * k, st.from[1] + (s[1] - st.from[1]) * k - Math.sin(k * Math.PI) * 62]; }
  gaze() { const s = this.tossAt(), [x, y] = this.heart(); return [s[0] - x, s[1] - y]; }
  /** กลางหน้าของตัวที่เกาะเถา */
  heart(a = this.a, v = this.v) { const h = hold(a, v, this.lift), [x, y] = heartOf(h.rot); return [h.x + x, h.y + y]; }
  go(ph) {
    this.ph = ph; this.pf = 0; if (ph !== 'win' && ph !== 'lose') return;
    this.hush(); const won = ph === 'win'; this.exit = won ? this.stay(3, 'oops', 64) : this.stay(16, 'bye', 118); this.end = this.exit + (won ? 64 : 88);
  }
  /** ลูกสมุนอยู่ต่อจนคนอ่านคำสุดท้ายของมันทัน แล้วค่อยหนี กล่องหุบตอนออกตัวพอดี (ผู้ใช้สั่ง 2 ม.ค. 2027: ตัวไม่อยู่ในจอแล้วห้ามมีกล่องคำพูดค้าง) */
  stay(from, key, min) { return Math.max(min, Math.round(from + vineLineLife(key).life * this.o.rate - 6)); }

  play(dt) {
    this.sw += dt; [this.a, this.v] = this.swing(this.sw);
    this.jeer = Math.max(0, (this.jeer || 0) - dt); this.sulk = Math.max(0, (this.sulk || 0) - dt); this.cat.mood = this.sulk > 0 ? 'sad' : 'smug';
    this.pose(this.jeer > 0 && this.v > 0 ? 'tease' : VineSwing.side(this.v)); this.rustle();
    if (this.over) { this.over += dt; if (this.over > 52) this.go('lose'); }
    else if (this.bar.k >= 1) this.countdown(dt);
  }
  /** เสียงเถาเสียดสีตอนผ่านกลาง */
  rustle() { if (Math.abs(this.v) > Math.abs(VINE.angle * this.w) * 0.995 && !this.whoosh) { this.whoosh = true; this.say('bananaRustle', 0.035); } else if (Math.abs(this.v) < 0.004) this.whoosh = false; }
  /** กดโดนแล้ว: ย่อตัวส่ายก้นเล็ง → กระโดดพุ่งไปหาดาว → ตะครุบ */
  pounce(f, at, dt) {
    const L = this.leap, k = clamp((f - L.at) / L.K); this.sw += dt; [this.a, this.v] = this.swing(this.sw); this.pose(VineSwing.side(this.v)); this.rustle();
    this.glow += (1 - this.glow) * (1 - 0.9 ** dt); this.cat.mood = f < L.at ? 'smug' : 'leap';
    this.cat.squat = f < L.at ? ease(clamp((f - 4) / 10)) : Math.max(0, this.cat.squat - 0.25 * dt);
    if (at(L.at)) { this.body.jump(); this.say('jump'); this.say('trill'); }
    this.cat.dx = L.dx * k * (1.16 - 0.16 * k); this.cat.lean = 0.3 * Math.sin(k * Math.PI * 0.75);
    if (f >= L.n) this.grab();
  }
  /** อุ้งเท้าถึงดาวแล้ว */
  grab() {
    const s = this.starOn(this.a, this.v);
    this.ok = true; this.freeze = 6; this.flash = { x: this.wx(s[0]), y: s[1], f0: this.f };
    this.star = { mode: 'won', t: 0, from: s }; this.a0 = this.a; this.v0 = this.v; this.cat.mood = 'happy'; this.body.boost?.(-6.4);          // ถีบตัวออกจากมันเบา ๆ แล้วลงพื้น
    this.say('hopeStar', 1); this.leaf(this.wx(s[0]), s[1], 8); this.go('win');
  }
  /** กล้องออกวิ่งต่อ · น้องที่อยู่ล้ำหน้าไปออกตัวช้ากว่ากล้อง จนกลับมาอยู่ตำแหน่งวิ่งปกติ */
  runOn(from, raw) { const k = clamp((this.pf - from) / 34), go = ease(k) * RUN * raw; this.cam += go; this.cat.dx = Math.max(0, this.cat.dx - go * 0.5); return k >= 1 && !this.cat.dx; }
  finish() { this.ph = 'done'; this.cat.mood = ''; this.cat.scared = 0; this.cat.hop = 0; this.cat.dx = 0; this.cat.squat = 0; this.cat.lean = 0; this.o.onEnd?.(this.ok); }
  /** จุดที่น้องถือดาว */
  catHand() { return [CAT_X + this.cat.dx + VINE.paw[0], this.body.y + VINE.paw[1] - this.cat.hop]; }

  win(f, at, dt, raw) {
    if (!this.won) { this.won = true; this.pose('shock'); this.mob.hit(0.06, 0.1); }
    this.cat.squat = 0; if (!this.body.onGround) this.cat.lean *= 0.86 ** dt;
    this.star.t += dt; this.glow = Math.max(0, this.glow - 0.04 * dt);
    // เถาเสียจังหวะ: ค่อย ๆ หมดแรงแต่สั่นหลุดจังหวะ
    const old = this.a, d = Math.exp(-f * 0.018);
    this.a = this.a0 * d * Math.cos(f * 0.05) + 0.07 * Math.sin(f * 0.34) * d + 0.04 * Math.sin(f * 0.13); this.v = (this.a - old) / dt;
    if (at(3)) { this.talk('mob', 'oops'); this.say('startle'); }
    const X = this.exit;
    if (at(X)) { this.hush('mob'); this.flee = [...this.heart(), ThiefAct.shockRot(this.a, X)]; this.pose('flee'); this.kick = 0; this.say('swish'); }
    if (at(X + 36)) { this.pose('hide'); this.shake = 1; this.leaf(this.wx(VINE.bush), G - 74, 12, 1.2); this.say('bananaRustle', 0.08); this.away = true; }
    if (at(46)) { this.o.onStar?.(); this.popAt = this.f; this.say('jingle'); }
    if (at(X + 42)) this.talk('cat', 'yay');
    if (at(96)) { this.star = { mode: 'got', t: 0 }; this.hopAt = f; }
    this.cat.hop = this.body.onGround && f > 60 && f < 84 ? Math.sin(((f - 60) / 24) * Math.PI) * 13 : 0;
    if (f >= this.end && this.runOn(this.end, raw)) this.finish();
  }
  lose(f, at, dt, raw) {
    if (this.ok == null) { this.a0 = this.a; this.v0 = this.v; this.glow = 0; this.ok = false; }
    // ผ่อนแรงโหนลงต่อจากความเร็วเดิม แล้วหัวเราะ
    const old = this.a, d = Math.exp(-f * 0.02);
    this.a = d * (this.a0 * Math.cos(this.w * f) + (this.v0 / this.w + this.a0 * 0.02 / this.w) * Math.sin(this.w * f));
    const X = this.exit;
    if (f > X) { const k = clamp((f - X) / 46); this.lift = 450 * k * k; this.a += 0.3 * Math.sin(k * 2.2) * k; }          // ขึ้นไปจนพ้นขอบบนของจอ iPad ด้วย
    this.v = (this.a - old) / dt;
    if (at(16)) { this.pose('laugh'); this.mob.hit(-0.03); this.talk('mob', 'bye'); this.say('bananaChuckle'); }
    if (at(52)) this.say('bananaChuckle');
    if (at(30)) this.cat.mood = 'sad';
    if (at(X)) { this.hush('mob'); this.pose('away'); this.mob.hit(0.05, 0.08); this.say('swish'); this.leaf(this.wx(VINE.pivot[0]), 20, 8); }
    if (at(X + 24)) { this.say('bananaRustle', 0.07); this.leaf(this.wx(VINE.pivot[0] + 40), 10, 10); }
    if (at(X + 46)) { this.star = { mode: 'gone' }; this.away = true; }
    if (at(X + 28)) { this.popAt = this.f; this.talk('cat', 'sad'); }
    if (f >= this.end && this.runOn(this.end, raw)) this.finish();
  }
  get popping() { return this.popAt != null && this.f - this.popAt < 96; }

  // ═════════ วาด ═════════
  /** ก่อนตัวน้อง: เถา ลูกสมุน พุ่มไม้ ดาว · cam = กล้องนับจากจุดเริ่มฉาก */
  draw(ctx, cam = this.cam) {
    const c = ctx, off = VINE_RUNIN - cam, time = this.f / 60, st = this.star, m = this.mob;
    if (off < -W - 200) return;
    const h = hold(this.a, this.v, this.lift), on = ON_VINE.has(m.pose), bx = VINE.bush + off;
    // เงาบนหญ้า ตามตัวที่โหน
    if (on || m.pose === 'leap' || m.pose === 'pop' || m.pose === 'flee') { const [fx, fy] = on ? this.heart() : this.fly(), x = fx + off, y = fy + 52, k = clamp(1 - (G - y) / 330, 0.25); c.fillStyle = `rgba(20,70,40,${0.2 * k})`; c.beginPath(); c.ellipse(x, G + 4, 46 * k, 6 * k, 0, 0, TAU); c.fill(); }
    const shock = m.pose === 'shock', lean = shock ? ThiefAct.shockRot(this.a, m.since) - 0.51 : h.rot;
    const vine = () => { c.save(); c.translate(off, 0); drawVine(c, VINE.pivot[0], VINE.pivot[1] - this.lift, h.x, h.y, { rot: lean, held: on, tail: on ? clamp(m.curl * 0.9 + (shock ? 0.4 : 0), -0.9, 1.35) : 0.12 * Math.sin(this.f * 0.05) + clamp(-this.v * 30, -0.6, 0.6), bow: clamp(this.v * 900, -26, 26) + 3 * Math.sin(this.f * 0.04), f: this.f }); c.restore(); };
    if (!on) vine();
    const pop = m.pose === 'pop' || m.pose === 'flee' || m.pose === 'hide'; if (pop) { c.save(); c.beginPath(); c.rect(-50, -400, W + 100, G + 396); c.clip(); }      // เท้าไม่โผล่ใต้พุ่ม
    if (m.pose === 'hide' && !this.away) {                       // โผล่แค่ขั้วกับตาตอนพุ่มสั่น
      const peek = clamp((this.cue - T.shake) / 16) * (0.6 + 0.4 * Math.sin(this.f * 0.2)); m.inAir(c, bx, this.den(peek), 0.05 * Math.sin(this.f * 0.7) * this.shake, 0);
    } else if (m.pose === 'pop' || m.pose === 'leap' || m.pose === 'flee') {
      const [x, y, rot, k] = this.fly(); m.inAir(c, x + off, y, rot, k);
    } else if (on) {
      // ดาวอยู่หลังมือ เถาอยู่หน้าแขนหลัง → มือกำทั้งสองอย่างจริง ๆ
      m.onVine(c, h.x + off, h.y, h.rot, this.a, () => { if (st.mode === 'held') { this.aura(c, off, time); const [x, y, r] = this.heldAt(); drawHopeStar(c, x + off, y, r, time, { bob: false, fx: false }); } vine(); });
    }
    if (pop) c.restore();
    // ดาว
    if (st.mode === 'fall') { const [x, y] = this.hook(); drawHopeStarFall(c, x + off, y, (st.t * HOPE_FALL.T) / (T.stuck - T.star), time, 3, VINE.star); }
    else if (st.mode === 'stuck') { const [x, y] = this.hook(); drawHopeStar(c, x + off, y, VINE.star, time, { bob: false }); }
    else if (st.mode === 'toss') { const [x, y] = this.tossAt(); c.save(); c.translate(x + off, y); c.rotate(-st.t * 0.24 * (1 - clamp(st.t / 26) ** 3)); drawHopeStar(c, 0, 0, VINE.star, time, { bob: false }); c.restore(); }
    drawUnder(c, 'bush0', bx, G + 5, 1.1, false, this.shake * 0.1 * Math.sin(this.f * 1.1));
    if (this.cue > T.pop) drawLaunch(c, bx - 34, G - 60, (this.cue - T.pop - 1) / 24, -0.62);
    for (const l of this.leaves) {
      c.globalAlpha = clamp((l.life - l.t) / 24); c.save(); c.translate(l.x - cam, l.y); c.rotate(l.r + Math.sin(l.t * 0.09) * 0.7); c.fillStyle = l.c;
      c.beginPath(); c.moveTo(-l.s * 1.7, 0); c.quadraticCurveTo(0, -l.s, l.s * 1.7, 0); c.quadraticCurveTo(0, l.s, -l.s * 1.7, 0); c.fill(); c.restore();
    }
    c.globalAlpha = 1;
  }
  /** กลางหน้าตอนแอบอยู่ในพุ่ม · peek 0 มิดหัว → 1 โผล่ตา */
  den(peek) { return G - 36 - 46 * peek; }
  /** ลูกสมุนตอนลอย [x, y กลางหน้า, เอียง, ไปได้กี่ส่วน]: พุ่ม → เถา · เถา → พุ่ม (หันหน้าหาน้อง เอาปลายเปลือกลงก่อน) */
  fly() {
    if (this.mob.pose === 'flee') {
      const [x0, y0, r0] = this.flee, k = clamp((this.pf - this.exit) / 36); return [x0 + (VINE.bush - x0) * k, y0 + (G - 14 - y0) * k * k - Math.sin(k * Math.PI) * 54, r0 * (1 - k) + 0.34 * Math.sin(k * Math.PI) + 0.3 * k, k];
    }
    const [x1, y1] = this.heart(this.a, 0), k = clamp((this.cue - T.pop) / (T.grab - T.pop)), e = 1 - (1 - k) ** 1.5, y0 = this.den(0.6);
    return [VINE.bush + (x1 - VINE.bush) * k, y0 + (y1 - y0) * e - Math.sin(k * Math.PI) * 40, -0.42 * Math.sin(k * Math.PI), k];
  }
  /** ดาวในมือลูกสมุน [x, y, รัศมี] */
  heldAt() { return [...this.starOn(this.a, this.v, this.lift, this.mob.up), VINE.star * (1 + 0.16 * this.glow)]; }
  /** แสงรอบดาว: ปกติบาง ๆ · กดโดนแล้ว น้องกำลังจะไปเอา = สว่างขึ้น */
  aura(c, off, time) {
    const [x, y, r] = this.heldAt(), g = this.glow, R = r * (2.3 + 1.1 * g + 0.12 * Math.sin(time * 7) * g), q = c.createRadialGradient(x + off, y, 2, x + off, y, R);
    q.addColorStop(0, `rgba(255,255,250,${0.55 + 0.4 * g})`); q.addColorStop(0.45, `rgba(255,248,222,${0.32 + 0.45 * g})`); q.addColorStop(0.72, `rgba(255,196,170,${0.14 + 0.2 * g})`); q.addColorStop(1, 'rgba(255,170,190,0)');
    c.fillStyle = q; c.beginPath(); c.arc(x + off, y, R, 0, TAU); c.fill();
    c.save(); c.translate(x + off, y + 0.6); c.rotate(Math.sin(time * 1.6) * 0.12); c.fillStyle = 'rgba(214,104,30,.62)'; c.fill(starPath(r * 1.13)); c.restore();          // ขอบเงาอุ่น ดาวไม่กลืนกับตัวกล้วย
  }

  /** หลังตัวน้อง: ดาวที่คว้าได้ กล่องคำพูด ป้าย */
  drawFront(ctx, cam = this.cam) {
    const c = ctx, st = this.star, time = this.f / 60, off = VINE_RUNIN - cam;
    if (st.mode === 'won') {
      const [x, y] = this.catHand(), k = ease(clamp(st.t / 9)), z = 1 - ease(clamp((st.t - 74) / 18));
      if (z > 0.02) drawHopeStar(c, st.from[0] + (x - st.from[0]) * k, st.from[1] + (y - st.from[1]) * k, VINE.star * z, time, { bob: false });
    }
    if (this.flash) { const k = (this.f - this.flash.f0) / 26; if (k < 1) drawHopeStarBurst(c, this.flash.x - cam, this.flash.y, k, 18); }
    for (const q of this.puffs) if (q.t > 0) this.drawPuff(c, q);
    if (this.bar.k > 0) drawTimingArc(c, this.bar, time);
    const on = this.ph === 'play' ? clamp((this.pf - BAR_IN) / 14) * clamp(1 - (this.over || 0) / 30) : this.ph === 'leap' ? clamp(1 - this.pf / 12) : 0;
    if (on > 0) { c.save(); c.globalAlpha *= on; c.translate(706, 34 - 20 * (1 - ease(on))); timeBar(c, this.left, this.o.time * 60, this.ph === 'leap'); c.restore(); }          // ที่เดียวกับแถบเวลาของด่าน 4
    for (const q of this.talks) this.drawTalk(c, q, off);
    if (this.popping) { const k = (this.f - this.popAt) / 96; this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ลูกสมุนโหนหนีไปแล้ว…', 372 - 6 * out(clamp(k * 5)), clamp(k * 9) * clamp((1 - k) * 5), this.ok ? 'gold' : 'plum'); }
  }
  /** ควันฟึดฟัดก้อนเล็ก ๆ ข้างแก้ม */
  drawPuff(c, q) {
    const k = q.t / q.life, r = q.r * (0.6 + 1.1 * out(k)), x = CAT_X + this.cat.dx + q.x, y = this.body.y - this.cat.hop + q.y;
    c.save(); c.globalAlpha *= clamp(k * 8) * (1 - k) ** 0.7 * 0.95; const ball = (d, tone) => { c.fillStyle = tone; c.beginPath(); for (const [a, b, s] of [[0, 0, 1], [-0.95, 0.3, 0.72], [0.8, 0.35, 0.66], [0.1, -0.62, 0.7]]) { c.moveTo(x + a * r + r * s + d, y + b * r); c.arc(x + a * r, y + b * r, r * s + d, 0, TAU); } c.fill(); };
    ball(0.9, 'rgba(214,150,172,.55)'); ball(0, '#FFF7FA'); c.restore();
  }
  drawTalk(c, q, off) {
    const text = VINE_LINES[q.key]; if (!text) return;       // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), w = cloudWidth(c, text) / 2 + 12; let x, y, tx, ty;
    if (q.who === 'cat') { tx = CAT_X + this.cat.dx - 12; ty = this.body.y - 104 - this.cat.hop; x = tx - 6; y = ty - 60; }
    else { const h = hold(this.a, this.v, this.lift), fly = this.mob.pose === 'flee' ? this.fly() : null; tx = (fly ? fly[0] + 30 : h.x + 16) + off; ty = fly ? fly[1] - 4 : h.y + 12; x = tx + 30 + w; y = ty - 34; if (this.ph === 'play') { x = VINE.pivot[0] + off + 218 + w; y = 128; tx = Math.min(tx, x - w - 20); ty = h.y - 6; } }          // กำลังแกว่ง: กล่องอยู่นิ่งทางขวา พ้นระยะแกว่ง อ่านได้
    drawCloudTalk(c, { text, x: clamp(x, w + 12, W - w - 12), y: Math.max(48, y), tx, ty, k: back(a) * ease(z), tone: q.who === 'cat' ? 'cat' : 'tree', t: this.f });
  }
  /** น้องวิ่งลุยกอหญ้า: หญ้าลู่ตามความเร็วจริงในฉาก */
  grassCat(cam, down = true) { return { x: cam + PLAYER_X + this.cat.dx, foot: down && this.cat.hop < 3, speed: this.cat.speedK * RUN }; }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.translate(W / 2, y); c.scale(s, s); c.font = '700 22px Mali, Mitr, sans-serif';
    jelly(c, c.measureText(text).width + 54, 42, tone); label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}
