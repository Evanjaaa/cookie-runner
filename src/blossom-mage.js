/**
 * เจ้าปลีกล้วยจอมเจ้าเล่ห์ — ลูกสมุนป่วนของด่าน 2 (ผู้ใช้ออกแบบ 30 ธ.ค. 2026)
 *   โผล่จากพุ่มไม้ (peek, leap) → วิ่งนำหน้า (run) → ร่ายเวทลงพื้น (cast) → วงแสงเตือน แล้วกับดักผุดขึ้นมา กระโดดหรือหมอบหลบตามชนิด
 *   หลบได้ 1 ครั้ง = เวทจากกับดักมาเป็นจุดม่วงเหนือหัวน้อง 1 ดวง (ไม่มีป้ายข้อความ ผู้ใช้สั่ง 30 ธ.ค.)
 *   หลบได้ติดกัน need ครั้ง = จุดม่วงทั้งหมดรวมพลัง พุ่งย้อนกลับใส่มันทีละลูก (back) เถาพันตัวมันเอง (tied) ดิ้น แล้วทิ้งปลาไว้ วิ่งหนีเข้าพุ่ม (flee, dive, hide)
 *   โดนกับดัก = เสียหัวใจตามปกติ มันหัวเราะ (laugh) แล้วเริ่มนับใหม่ · ร่ายครบ casts ครั้งยังไม่สำเร็จ = มันกลับเข้าป่าเอง ไม่เสียอะไรเพิ่ม
 * กับดัก = สิ่งกีดขวางจริงในสนาม (level.obstacles) การชน โล่ ปลาปักเป้า จึงใช้กติกาเดียวกับของในแมพ วางเฉพาะที่โล่ง (roomFor)
 * พิกัด: ตัวลูกสมุนกับลูกไฟ = จอ · กับดักกับพุ่มไม้ = สนาม · FishTrain เป็นคนเรียก step / draw
 */
import { GROUND_Y, SPEED, VIEW } from './config.js';
import { PROP_OBSTACLES } from './obstacles.js';
import { back, clamp, countRoom, drawSay, ease, endOf, gifts, liftFish, mix, near, plant, pull, roomFor, starsOf, touching } from './minion-kit.js';
import { lifeOf } from './banana-lines.js';
import { wayAt } from './minion-path.js';
import { drawBlossom, drawOrb } from './render/blossom-mage.js';
import { CAST_LONG, handAt, LAUGH_LONG, RELEASE } from './render/blossom-act.js';
import { boltPath, drawAura, drawBolt, drawCharge, drawDot, drawGather, drawImpact, drawSeal, drawSwoosh, IMPACT, VIOLET } from './render/mage-magic.js';
import { drawLeaf } from './render/mage-bush.js';
import { TRAPS } from './render/blossom-trap.js';
import { PROP_ART } from './render/props/index.js';
import { glowMote } from './render/entities.js';

/** need = หลบติดกันกี่ครั้ง · casts = ร่ายมากสุดกี่ครั้ง · gift = ปลาที่ทำหล่น · ที่เหลือเป็นเฟรม (60 = 1 วินาที)
 *  gap = วิ่งก่อนร่ายครั้งต่อไป · calm = พักหลังกับดักหายไป · gather, next, fly = เวทย้อนกลับ: รวมพลัง ลูกต่อไปห่างกัน เวลาบิน */
export const MAGE = { need: 3, casts: 6, gift: 12, wind: RELEASE, land: 13, warn: 28, grow: 13, gap: 58, calm: 18, laugh: LAUGH_LONG, gather: 24, next: 7, fly: 27, wrap: 22, tied: 108, wait: 660 };
const WIDE = Math.max(...[...TRAPS.jump, ...TRAPS.slide].map((id) => PROP_OBSTACLES[id].w));          // กับดักชิ้นกว้างสุด ใช้หาที่โล่ง
const AT = 786, DROP = 736, S = 1.02;          // ที่วิ่งนำหน้าบนจอ · จุดที่เวทลงพื้นบนจอ · ขนาดตัว
const TAU = Math.PI * 2;
const SUCK = 16, WAKE = 11;          // SUCK = เวทจากกับดักลอยมาเป็นจุดม่วงกี่เฟรม · WAKE = หางริบบิ้นตามหลังลูกเวทกี่เฟรม
const LINES = { peek: 'คิก ๆ ๆ มาแล้ว!', cast: ['ลองหลบดูสิ!', 'รับเวทของข้า!', 'คราวนี้ไม่รอดแน่!'], laugh: ['โดนเข้าแล้ว ฮิฮิ!', 'ติดกับจนได้!', 'หลงกลข้าแล้ว!'], miss: ['หืม หลบได้เหรอ!', 'ฮึ่ม! อีกทีเดียว!'], block: 'ฮึ่ม! มีปลาช่วยด้วยเหรอ!', back: 'เอ๊ะ! เวทย้อนมา!', tied: 'ว้าย! ปล่อยข้านะ!', flee: 'หนีก่อนล่ะ!', bye: 'วันนี้พอแค่นี้ แบร่!' };

/** จากจุด from ถึงปลายทาง end ร่ายเวทได้ราวกี่ครั้ง (หน้าออกแบบด่านใช้บอกว่าเว้นที่โล่งพอไหม) */
export const castRoom = (scene, from, end, stars = []) => countRoom(scene, from, end, stars, { first: 1840, next: 1010, wait: MAGE.wait * SPEED.run, max: MAGE.casts, w: WIDE });

export class BlossomMage {
  /** rules = ปรับกติกาเฉพาะสนาม (สนามบอสด่าน 5 ใช้ throne-mini.js) · ไม่ส่ง = กติกาด่าน 2 ตามเดิม */
  constructor(train, rules) {
    this.R = { ...MAGE, at: AT, drop: DROP, hits: Infinity, ...rules }; this.L = { ...LINES, ...rules?.lines }; this.train = train; this.g = train.g; this.f = 0; this.mood = Math.round(this.g.camera); this.past = null; this.st = 'peek'; this.t = 0; this.x = 0; this.hop = 0; this.duck = 0; this.idle = 0;
    this.win = 0; this.casts = 0; this.struck = 0; this.trap = null; this.back = null; this.say = null; this.pop = 0; this.dots = []; this.lost = null; this.hits = []; this.jolt = 0; this.gasp = 0; this.calm = 0; this.last = null; this.caught = false; this.bits = [];
    this.bush = this.R.arena ? null : this.newBush(this.g.camera + VIEW.W + 90);
    if (this.R.arena) { this.x = VIEW.W + 70; this.go('leap'); this.talk(this.L.peek, 62); this.sound('sweetPeek'); }          // สนามบอสไม่มีพุ่มไม้: กระโดดเข้ามาจากขอบขวา
  }
  get cx() { return this.train.cx; }
  newBush(from) { const L = this.g.level; for (let x = from; x < from + 700; x += 20) if (!L.obstacles.some((o) => near(o, x - 90, x + 90)) && !L.pits.some((o) => near(o, x - 60, x + 60))) return { x, shake: 0, rise: 0 }; return { x: from, shake: 0, rise: 0 }; }
  go(st) { this.past = { v: this.t, mood: this.mood }; this.mood++; this.st = st; this.t = 0; this.x0 = this.x; this.h0 = this.hop; }
  talk(text, dur = 70) { this.say = { text, t: 0, dur: Math.max(dur, lifeOf(text)) }; }
  sound(n) { this.train.sound(n); }
  leaves(x, y, n = 12) { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 1.6 + Math.random() * 3; this.bits.push({ x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 2.6 + Math.random() * 2.6, a: Math.random() * TAU, ph: Math.random() * TAU, t: 0 }); } }

  /** หน้าของน้อง: เคืองตอนมันเยาะ ยิ้มตอนมันโดนพันเอง */
  get face() { return this.st === 'laugh' || this.st === 'bye' ? 'cross' : this.st === 'tied' || this.st === 'flee' && this.caught ? 'glad' : null; }
  /** พักทันที (เข้ามินิเกม/เส้นชัย): เก็บกับดัก แล้วตัวมันวิ่งออกจากจอ */
  rest() {
    const q = this.trap; if (q) { if (q.o) pull(this.g.level, q.o); this.trap = null; } this.back = null; this.say = null; this.lose();
    if (this.st === 'peek') this.st = 'hide'; else if (!['hide', 'gone'].includes(this.st)) { if (this.caught && !this.gave) this.give(); this.go('gone'); }
  }

  // ── กับดัก ──
  pickKind() {          // ในสามครั้งมีหมอบอย่างน้อยหนึ่ง และไม่ซ้ำแบบเดิมติดกัน
    const low = this.last === 'slide' ? false : this.sinceLow >= 1 || Math.random() < 0.45; this.sinceLow = low ? 0 : (this.sinceLow || 0) + 1;
    const list = (low ? TRAPS.slide : TRAPS.jump).filter((id) => id !== this.lastId); this.last = low ? 'slide' : 'jump'; return (this.lastId = list[Math.floor(Math.random() * list.length)]);
  }
  cast() {
    const id = this.pickKind(), w = PROP_OBSTACLES[id].w, x = this.g.camera + (this.R.wind + this.R.land) * SPEED.run + this.R.drop - w / 2;
    this.next = { id, x, w, low: this.last === 'slide' }; this.casts++; this.talk(this.L.cast[(this.casts - 1) % 3], 58); this.sound('mobCharge'); this.go('cast');
  }
  stepTrap(dt) {
    const q = this.trap; if (!q) return; const g = this.g, cam = g.camera, mid = q.x + q.w / 2; q.t += dt;
    if (q.st === 'fly') { const k = clamp(q.t / this.R.land); q.sx = mix(q.x0, this.R.drop, k) - Math.sin(k * Math.PI) * 30; q.sy = mix(q.y0, GROUND_Y - 6, k * k) - Math.sin(k * Math.PI) * 26; if (k >= 1) { q.st = 'warn'; q.t = 0; this.sound('bananaStumpRumble'); g.particles.burst(mid, GROUND_Y - 6, 14, 'goldfish', 5, VIOLET[1]); } }
    else if (q.st === 'warn') { if (q.t >= this.R.warn) { q.st = 'grow'; q.t = 0; Object.assign(q, plant(g.level, q.x, q.id, q.low)); this.sound('bananaStumpPop'); g.shake = Math.max(g.shake, 3); g.particles.burst(mid, GROUND_Y - 4, 10, 'crumb', 5); } }
    else if (q.st === 'grow' || q.st === 'live') {
      const k = clamp(q.t / this.R.grow); if (q.st === 'grow') { q.o.rise = [mix(0.5, 1, back(k)), back(k)]; liftFish(q.fish, k); if (k >= 1) { q.st = 'live'; q.o.rise = null; } }
      const bx = g.player.box.x + cam, o = q.o;
      if (!q.hit && (o.smashed || touching(g, o))) { q.hit = true; if (o.smashed) this.talk(this.L.block, 66); else { this.win = 0; this.struck++; this.lose(); this.mock = true; } }          // ปลาปักเป้ารับแทน = ไม่นับ แต่ที่หลบไว้แล้วไม่หาย
      if (o.smashed) this.trap = null;
      else if (o.x + o.w < bx - 6) { q.st = 'fade'; q.t = 0; if (!q.hit) this.dodged(q); }
    } else if (q.st === 'fade') { const k = clamp(q.t / 22); q.o.rise = [1 - k * 0.5, 1 - ease(k)]; if (k >= 1) { pull(g.level, q.o); this.trap = null; } }
  }
  dodged(q) {
    const x = q.x + q.w / 2 - this.g.camera, y = q.o.y + q.o.h / 2; this.win = Math.min(this.R.need, this.win + 1); this.pop = 60; while (this.dots.length < this.win) this.dots.push({ t: 0, x, y }); this.g.particles.burst(q.x + q.w / 2, y, 12, 'goldfish', 5, VIOLET[1]);
    if (this.win < this.R.need) { this.sound('sweetBell'); this.talk(this.L.miss[this.win - 1] ?? this.L.miss[0], 66); return; }
    this.sound('missionDone'); this.back = { t: -SUCK, hits: 0 }; this.say = null;
  }
  /** จุดม่วงแตกหายไป (โดนกับดัก หรือมันกลับไปแล้ว) */
  lose() { if (this.dots.length) this.lost = { t: 0, at: this.dots.map((d, i) => this.dotAt(i)) }; this.dots = []; }
  /** จุดม่วงดวงที่ i บนจอ: ลอยเหนือหัวน้อง · ตอนรวมพลังหมุนวนยกสูงขึ้น · ก่อนถึงหัว = กำลังลอยมาจากกับดัก */
  dotAt(i) {
    const n = this.R.need, x0 = this.cx + 8, y0 = Math.max(52, this.train.midY - 64), b = this.back, g = b ? ease(clamp(b.t / 12)) : 0, a = b ? i / n * TAU - Math.PI / 2 + Math.max(0, b.t) * 0.24 : 0;
    let x = mix(x0 + (i - (n - 1) / 2) * 22, x0 + Math.cos(a) * 25, g), y = mix(y0 + Math.sin(this.f * 0.11 + i * 1.3) * 1.8, y0 - 16 + Math.sin(a) * 10, g); const d = this.dots[i], k = d ? clamp(d.t / SUCK) : 1;
    if (k < 1) { const e = ease(k); x = mix(d.x, x, e); y = mix(d.y, y, e) - Math.sin(k * Math.PI) * 34; } return [x, y];
  }
  /** เวทย้อนกลับ: รวมพลัง แล้วพุ่งทีละลูก คืน true เมื่อโดนครบ */
  stepBack(dt) {
    const b = this.back, g = this.g; const was = b.t; b.t += dt; if (was < 0 && b.t >= 0) this.sound('mobCharge');
    for (let i = 0; i < this.R.need; i++) { const go = this.R.gather + i * this.R.next; if (was < go && b.t >= go) { b.from ??= []; b.from[i] = this.dotAt(i); this.sound('swish'); } }
    if (b.t > this.R.gather + this.R.fly * 0.35 && !b.saw) { b.saw = true; this.gasp = 1; this.talk(this.L.back, 44); this.sound('startle'); }          // สะดุ้งโหยง แล้วเปลี่ยนเป็นท่าตกใจ
    while (b.hits < this.R.need && b.t >= this.R.gather + b.hits * this.R.next + this.R.fly) {
      b.hits++; const big = b.hits === this.R.need; this.jolt = 1; this.hits.push({ t: 0, big, seed: b.hits * 1.9, x: big ? 0 : (b.hits - 1.5) * 16, y: big ? 0 : (b.hits - 1.5) * -14 }); g.shake = Math.max(g.shake, big ? 7 : 4); this.sound(big ? 'snowGather' : 'bubblePop'); g.particles.burst(this.x + g.camera, this.mid, big ? 26 : 12, 'goldfish', big ? 7 : 5, VIOLET[big ? 0 : 1]);
    }
    return b.hits >= this.R.need;
  }
  give() { this.gave = true; if (this.R.give) return this.R.give(this.x, GROUND_Y - this.hop - 50); gifts(this.train, this.x + this.g.camera, GROUND_Y - this.hop - 50, this.R.gift); }

  // ── จังหวะของตัวมัน ── คืน true = จบแล้ว
  step(dt) {
    const g = this.g, cam = g.camera, B = this.bush; this.f += dt; this.t += dt; if (this.say && (this.say.t += dt) > this.say.dur) this.say = null; this.pop = Math.max(0, this.pop - dt); this.jolt = Math.max(0, this.jolt - dt / 12); this.gasp = Math.max(0, this.gasp - dt / 16);
    for (const d of this.dots) d.t += dt; if (this.lost && (this.lost.t += dt) > 18) this.lost = null; this.hits = this.hits.filter((h) => (h.t += dt) < IMPACT);
    this.bits = this.bits.filter((q) => {           // ใบพุ่งขึ้นแล้วค่อยร่อนส่ายลงมา
      const slow = 0.95 ** dt; q.t += dt; q.vx *= slow; q.vy = q.vy * slow + 0.085 * dt; q.x += (q.vx - 1.6 + Math.sin(q.t * 0.13 + q.ph) * 0.9) * dt; q.y += q.vy * dt; q.a += Math.cos(q.t * 0.13 + q.ph) * 0.07 * dt; return q.t < 78 && q.y < GROUND_Y + 4; });
    if (B) { B.shake = Math.max(0, B.shake - dt / 26); if (B.x - cam < -110) { this.bush = null; if (this.st === 'hide') return true; } }
    this.stepTrap(dt); let up = 0; const sx = B ? B.x - cam : 0, t = this.t;
    if (this.st === 'peek') {          // โผล่ขึ้นมาหลังพุ่ม มองน้อง แล้วกระโดดออกมาเมื่อน้องวิ่งเข้าใกล้
      this.x = sx; const was = B.rise; B.rise = clamp((VIEW.W + 20 - sx) / 130); if (!was && B.rise) { B.shake = 1; this.sound('bananaRustle'); }
      if (!this.said && sx < VIEW.W - 170) { this.said = true; this.talk(this.L.peek, 62); this.sound('sweetPeek'); }
      if (sx < 560) { B.shake = 1.4; this.leaves(sx, GROUND_Y - 34, 16); this.sound('bananaRustle'); if (this.say) this.say.dur = Math.min(this.say.dur, this.say.t + 8); this.go('leap'); }
    } else if (this.st === 'leap') { const k = clamp(t / 36); this.x = mix(this.x0, this.R.at, ease(k)); up = Math.sin(k * Math.PI) * 88 + (1 - k) * 12; if (k >= 1) this.go('run'); }
    else if (this.st === 'run') {
      this.x += (this.R.at + Math.sin(this.f * 0.045) * 12 - this.x) * 0.1 * dt; this.idle += dt; this.calm = this.trap ? 0 : this.calm + dt;
      if (this.back) { if (this.stepBack(dt)) { this.back = null; this.dots = []; this.caught = true; this.train.caught++; this.go('tied'); } }
      else if (this.mock && t > 6) { this.mock = false; this.talk(this.L.laugh[(this.casts - 1) % 3], 62); this.sound('nobleGiggle'); this.go('laugh'); }
      else if (!this.trap && t > this.R.gap && this.calm > this.R.calm) {
        const x = cam + (this.R.wind + this.R.land) * SPEED.run + this.R.drop;
        if (this.casts >= this.R.casts || this.struck >= this.R.hits || this.idle > this.R.wait || x > endOf(g)) { this.talk(this.L.bye, 74); this.sound('nobleGiggle'); this.lose(); this.go('bye'); }
        else if (roomFor(g.level, x - WIDE / 2, WIDE, starsOf(g))) { this.idle = 0; this.cast(); }
      }
    } else if (this.st === 'cast') {
      this.x += (this.R.at - (t < 9 ? 12 : 0) - this.x) * 0.1 * dt; up = Math.sin(clamp(t / CAST_LONG) * Math.PI) ** 0.8 * 30;          // ชะลอเข้าหาน้องตอนหมุนตัว แล้วลอยขึ้นร่าย
      if (t >= this.R.wind && this.next) { const [ox, oy] = handAt(t, S, this.f); this.trap = { ...this.next, st: 'fly', t: 0, x0: this.x + ox, y0: GROUND_Y - this.hop + oy, sx: this.x + ox, sy: GROUND_Y - this.hop + oy }; this.next = null; this.sound('swish'); }
      if (t >= CAST_LONG) this.go('run');
    } else if (this.st === 'laugh' || this.st === 'bye') { this.x += (this.R.at - this.x) * 0.1 * dt; up = Math.abs(Math.sin(t * 0.19)) * 15; if (t >= this.R.laugh) { if (this.st === 'bye') this.flee(); else this.go('run'); } }
    else if (this.st === 'tied') {          // เถารัด กระโดดดิ้นถอยลงมาหาน้อง
      const k = clamp(t / this.R.wrap); this.x -= 1.7 * k * dt; up = Math.max(this.h0 * (1 - k), k * Math.abs(Math.sin((t - this.R.wrap) * 0.17)) * 13); if (!this.cried && k >= 1) { this.cried = true; this.talk(this.L.tied, 70); this.sound('startle'); }
      if (t >= this.R.tied) { this.leaves(this.x, this.mid, 14); this.sound('bubblePop'); this.give(); this.talk(this.L.flee, 50); this.flee(); }
    } else if (this.st === 'flee') { this.x += Math.min(4.2, 1 + t * 0.12) * dt; if (this.x > sx - 46) this.go('dive'); }          // พุ่มใหม่วิ่งเข้าจอมาเจอกันพอดี
    else if (this.st === 'dive') { const k = clamp(t / 20); this.x = mix(this.x0, sx, k); up = Math.sin(k * Math.PI) * 64; if (k >= 0.82 && !this.dived) { this.dived = true; B.shake = 1.5; this.leaves(sx, GROUND_Y - 34, 16); this.sound('bananaRustle'); this.sound('sweetHide'); } if (k >= 1) this.go('hide'); }
    else if (this.st === 'gone') { this.x += (4 + t * 0.12) * dt; if (this.x > VIEW.W + 120) return true; }
    else if (this.st === 'hide' && B) B.rise = Math.max(0, B.rise - 0.08 * dt);
    if (!B && this.st === 'hide') return true;
    const way = ['peek', 'hide', 'dive', 'tied'].includes(this.st) ? { up: 0, duck: 0 } : wayAt(g.level, this.x + cam); this.hop = Math.max(up, way.up) + Math.sin(this.gasp * Math.PI) * 24; this.duck = this.st === 'cast' ? 0 : way.duck;
    return false;
  }
  flee() { if (this.R.arena) return this.go('gone'); this.bush = this.newBush(this.g.camera + VIEW.W + 100); this.go('flee'); }
  get mid() { return GROUND_Y - this.hop - 42; }

  // ── วาด ──
  get look() { const x = this.cx + 8 - this.x, y = this.train.midY - 26 - (this.mid + 4), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 30); return [x / d * k, y / d * k]; }
  /** วงแสงเตือนบนพื้น + เงาจาง ๆ ของกับดัก + ลูกศรบอกว่าต้องกระโดดหรือหมอบ */
  drawRing(c, q) {
    const x = q.x + q.w / 2 - this.g.camera, on = q.st === 'warn' ? clamp(q.t / 7) : q.st === 'grow' ? 1 : q.st === 'live' ? 1 - clamp((q.t - this.R.grow) / 20) : 0; if (on <= 0) return;
    const f = this.f, w = q.w / 2 + 26, y = GROUND_Y + 3; this.g.hush?.push([x - w - 6, x + w + 6]); const lit = q.st === 'warn' ? 1 : 1 - clamp(q.t / this.R.grow);          // ลำแสงจางตอนกับดักผุด จะได้เห็นภาพชัด
    c.save(); c.globalAlpha *= on; drawSeal(c, x, y, w, f, lit); c.restore(); if (q.st !== 'warn') return;
    const d = PROP_OBSTACLES[q.id]; c.save(); c.globalAlpha *= on * (0.26 + Math.sin(f * 0.3) * 0.06); PROP_ART[q.id](c, x - q.w / 2, q.low ? d.top : GROUND_Y - d.h, d.w, d.h, true); c.restore();
    const s = q.low ? 1 : -1, by = q.low ? 246 : 232, dy = s * Math.abs(Math.sin(f * 0.2)) * 9; c.save(); c.globalAlpha *= on; c.lineCap = c.lineJoin = 'round';
    for (const j of [0, 1]) for (const [col, lw] of [['#5B1696', 13], ['#FFFFFF', 7]]) { c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = on * (j ? 1 : 0.62); const yy = by + dy + (j - 0.5) * 20 * s; c.beginPath(); c.moveTo(x - 17, yy - s * 6); c.lineTo(x, yy + s * 7); c.lineTo(x + 17, yy - s * 6); c.stroke(); }
    c.restore();
  }
  drawBits(c) { for (const q of this.bits) { c.save(); c.globalAlpha *= 1 - clamp((q.t - 54) / 24); c.translate(q.x, q.y); c.rotate(q.a); drawLeaf(c, q.r, Math.cos(q.t * 0.16 + q.ph), 0.5 + (q.ph % 1) * 0.3); c.restore(); } }
  /** ชั้นหลังตัวน้อง */
  draw(c) {
    const q = this.trap, B = this.bush, cam = this.g.camera, f = this.f, st = this.st; if (q && q.st !== 'fly') this.drawRing(c, q); const spell = st === 'tied' ? clamp((48 - this.t) / 24) : 0;          // เวทวนรอบตัวตอนโดน แล้วจางจนเห็นเถา
    const bush = () => { if (B && B.x - cam < VIEW.W + 100) drawBlossom(c, B.x - cam, GROUND_Y + 2, { pose: 'bush', s: S, t: f, rustle: Math.min(1.4, B.shake) }); };
    if (st === 'peek' || st === 'hide' && !this.dived) { if (B && B.x - cam < VIEW.W + 100) drawBlossom(c, B.x - cam, GROUND_Y + 2, { pose: 'peek', s: S, t: f, rise: B.rise, rustle: Math.min(1.2, B.shake), look: this.look, mood: st === 'peek' ? this.mood : null, v: this.t }); this.drawBits(c); return; }
    if (st !== 'hide') {
      const k = clamp(this.hop / 110), y = GROUND_Y - this.hop, wrap = st === 'tied' ? clamp(this.t / this.R.wrap) : 0;
      c.fillStyle = `rgba(58,29,11,${0.2 * (1 - k * 0.6)})`; c.beginPath(); c.ellipse(this.x, GROUND_Y + 1, 27 * (1 - k * 0.4), 3, 0, 0, TAU); c.fill();
      const pose = st === 'cast' ? 'cast' : st === 'laugh' || st === 'bye' ? 'laugh' : st === 'tied' ? 'tied' : this.caught && ['flee', 'dive', 'gone'].includes(st) || this.back?.saw ? 'panic' : 'run', air = pose === 'run' && this.hop > 14;
      drawAura(c, this.x, y - 42, spell, f, -1); const j = Math.sin(this.jolt * Math.PI), z = Math.sin(this.gasp * Math.PI * 2) * 0.1 * this.gasp, clip = pose === 'cast' || pose === 'laugh' ? { u: this.t, air: clamp(this.hop / 14) } : { wrap };
      c.save(); c.translate(this.x + j * 9, y); c.scale(1 + j * 0.05 + z, (1 - this.duck * 0.4) * (1 - j * 0.07 - z)); drawBlossom(c, 0, 0, { pose, s: S, t: f, look: this.look, rot: (st === 'dive' ? this.t / 20 * 0.7 : air ? 0.1 : 0) + j * 0.2, mood: this.mood, v: this.t, past: this.past, ...clip });
      if (pose === 'cast') { const [hx, hy] = handAt(this.t, S, f), k = ease(clamp((this.t - 3) / (this.R.wind - 5))); if (this.next) { drawCharge(c, hx, hy, k, f); drawOrb(c, hx, hy, f, S * k); } else drawSwoosh(c, hx, hy, this.t - this.R.wind + 1); } c.restore(); drawAura(c, this.x, y - 42, spell, f, 1);
    }
    bush(); this.drawBits(c);
  }
  /** ชั้นหน้าตัวน้อง: ลูกไฟ จุดม่วงเหนือหัวน้อง เวทที่ย้อนกลับ กล่องคำพูด */
  drawFront(c) {
    const q = this.trap, f = this.f, b = this.back, s = this.say, n = this.R.need;
    if (q?.st === 'fly') drawOrb(c, q.sx, q.sy, f, S);
    if (b && b.t > 0) { const x = this.cx + 8, y = Math.max(52, this.train.midY - 64) - 16; drawGather(c, x, y, clamp(b.t / (this.R.gather + 6)), f); }
    this.dots.forEach((d, i) => {          // จุดที่ได้แล้วลอยเหนือหัวน้องตลอด จนรวมพลังพุ่งออกไป
      const go = b ? b.t - this.R.gather - i * this.R.next : -1; if (b?.from?.[i]) { const [x0, y0] = b.from[i], at = (v) => clamp(v / this.R.fly) ** 1.35; if (go < this.R.fly + WAKE) drawBolt(c, (v) => boltPath(i, x0, y0, this.x, this.mid, v), at(go - WAKE), at(go), f, i * 2.1); return; }
      const [x, y] = this.dotAt(i), z = b ? 1 + ease(clamp(b.t / this.R.gather)) * 0.25 : back(clamp((d.t - SUCK * 0.5) / 12)); if (d.t < SUCK) glowMote(c, x, y, 20, 'mage', VIOLET, 0.9); drawDot(c, x, y, { f, r: 7.6 * Math.max(0.55, z) });
    });
    if (this.pop && !b) for (let i = this.dots.length; i < n; i++) drawDot(c, ...this.dotAt(i), { on: false, r: 6.4, a: clamp(this.pop / 12) * clamp((60 - this.pop) / 8) });          // ยังขาดอีกกี่ดวง (แวบเดียวแล้วจาง)
    if (this.lost) { const k = this.lost.t / 18; this.lost.at.forEach(([x, y], i) => { for (let q = 0; q < 6; q++) { const a = q / 6 * TAU + i; glowMote(c, x + Math.cos(a) * 26 * k, y + Math.sin(a) * 22 * k + 16 * k * k, 7 * (1 - k), 'mage', VIOLET, 1 - k); } }); }
    for (const h of this.hits) drawImpact(c, this.x + h.x, this.mid + h.y, h.t, h.seed, h.big);
    if (s && this.st !== 'hide') { const ty = GROUND_Y - Math.min(this.hop, 40) - 92; drawSay(c, s, { x: this.x, y: ty - 46, tx: this.x, ty, tone: 'king', f }); }
  }
}
