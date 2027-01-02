/**
 * เจ้ากล้วยจอมบิน — ลูกสมุนป่วนของด่าน 3 (ผู้ใช้ออกแบบ 30 ธ.ค. 2026)
 *   โฉบเข้ามาจากขอบจอ (swoop) → เกาะหัวน้องขย่มเล่น (cling) บินวนรอบหัว (orbit) ยื่นหน้ามากวน (nag) น้องวิ่งช้าลงราว 2.6 วินาที แล้วมันไปเอง (up)
 *   (ผู้ใช้ 31 ธ.ค.: "มาเกาะแกะให้น้องวิ่งช้าลงสัก 2-3 วิ แล้วมันก็ไปเอง" · ช่วงนี้ไม่เสียอะไร กระโดด/หมอบได้ตามปกติ เส้นทางกระโดดในสนามเท่าเดิมเพราะช้าทั้งโลก)
 *   → บินนำอยู่ข้างบน (fly) หัวเราะเยาะ (laugh) → หยิบกล้วยยักษ์ (hold) มีเงากับวงเตือนบนพื้น แล้วปล่อย (drop)
 *   กล้วยกระแทกพื้น เปลือกกาง = สิ่งกีดขวางชั่วคราว ต้องกระโดดข้าม · ทิ้งครบ rounds แล้วลดระดับลงมาบินยั่ว (come, hang, back) สูงสุด passes รอบ
 *   น้องกระโดดโดนตัว = ตะปบได้ (caught) หมุนติ้วมึน (spin) ทำปลาหล่น แล้วรีบหนี (flee) · ไม่ตะปบก็ได้ ครบรอบแล้วมันบินจากไปเอง (bye, leave) ไม่เสียอะไร
 * เปลือกกล้วย = สิ่งกีดขวางจริงในสนาม (minion-kit.js) ชนแล้วเสียหัวใจตามปกติ · ตัวมันเองไม่ทำร้ายน้อง
 * พิกัด: ตัวมัน = จอ · กล้วยกับเงา = สนาม · FishTrain เป็นคนเรียก step / draw
 */
import { GROUND_Y, SPEED, VIEW } from './config.js';
import { PROP_OBSTACLES } from './obstacles.js';
import { back, clamp, countRoom, drawSay, ease, endOf, gifts, liftFish, mix, openAir, plant, pull, roomFor, starsOf, touching } from './minion-kit.js';
import { lifeOf } from './banana-lines.js';
import { beat, drawDaze, drawFlyer, drawFruit, fruitAt } from './render/leaf-flyer.js';
import { PROP_ART } from './render/props/index.js';
import { jelly, label } from './render/mini-banner.js';

/** rounds = รอบละกี่ลูก · gift = ปลาที่ทำหล่น · passes = ลงมายั่วกี่รอบ · cling + orbit + nag = เวลาที่เกาะแกะน้อง · ที่เหลือเป็นเฟรม (60 = 1 วินาที) */
export const FLYER = { rounds: [1, 1, 2], gift: 12, passes: 3, swoop: 62, cling: 62, orbit: 62, nag: 32, up: 42, grab: 14, hold: 46, fall: 28, open: 16, laugh: 50, come: 40, hang: 64, back: 34, caught: 22, spin: 82, wait: 420 };
export const PEEL = 'bananaRiver_Obstacle_Single_05';
const HIGH = 150, LOW = [272, 162], AT = [600, 560, 600], S = 1.04, REACH = 50, TWIN = 384;          // ความสูงตอนบินนำ · จุดที่ลงมายั่ว · ระยะตะปบถึง · สองลูกติดห่างกันเท่าไหร่
const DRIFT = FLYER.fall * SPEED.run / 2, TAU = Math.PI * 2;          // กล้วยพุ่งไปข้างหน้าอีกนิดก่อนถึงพื้น เพราะปล่อยตอนกำลังบิน
const SLOW = 0.5, HEAD = ['cling', 'orbit', 'nag'], RIDE = 20, ROUND = 60, PAT = 0.19;          // โลกช้าลงเหลือเท่าไหร่ตอนมันเกาะ · ท่าที่อยู่กับหัวน้อง · ลอยเหนือหัวเท่าไหร่ · รัศมีบินวน · จังหวะขย่ม
const LINES = { hello: 'วู้ว! จอมบินมาแล้ว!', nag: 'ช้าหน่อยสิ จะรีบไปไหน!', go: 'ทีนี้เจอกล้วยยักษ์แน่!', hold: ['รับกล้วยไปกิน!', 'ระวังหัวนะ!', 'สองลูกไปเลย!'], hit: ['ลื่นล่ะสิ ฮิฮิ!', 'ลื่นปรื๊ดเลย!', 'โดนเต็ม ๆ!'], tease: ['แน่จริงก็จับให้ได้สิ!', 'กระโดดถึงไหมล่ะ!', 'ให้โอกาสอีกทีก็ได้!'], miss: 'ไม่ถึงล่ะสิ!', block: 'ขี้โกง! มีปลาช่วย!', dizzy: 'โอ๊ย ตาลายไปหมด!', flee: 'ฝากไว้ก่อนเถอะ!', bye: 'จับไม่ได้หรอก แบร่!' };

/** จากจุด from ถึงปลายทาง end ทิ้งกล้วยได้ราวกี่รอบ (หน้าออกแบบด่าน) */
export const dropRoom = (scene, from, end, stars = []) => countRoom(scene, from, end, stars, { first: 2440, next: 1000, wait: FLYER.wait * SPEED.run, max: FLYER.rounds.length, w: 58 });
/** ช่วงโล่งที่น้องต้องมีตอนมันลงมายั่ว เทียบกับตัวน้อง */
const SPAN = [FLYER.come * SPEED.run / 2 - 40, (FLYER.come + FLYER.hang) * SPEED.run + 180];

export class LeafFlyer {
  /** rules = ปรับกติกาเฉพาะสนาม (สนามบอสด่าน 5 ใช้ throne-mini.js) · ไม่ส่ง = กติกาด่าน 3 ตามเดิม */
  constructor(train, rules) {
    this.R = { ...FLYER, at: AT, low: LOW, high: HIGH, top: 64, slow: SLOW, ...rules }; this.L = { ...LINES, ...rules?.lines }; this.train = train; this.g = train.g; this.f = 0; this.st = 'swoop'; this.t = 0; this.x = VIEW.W + 90; this.y = 30; this.rot = 0;
    this.round = 0; this.pass = 0; this.idle = 0; this.hits = 0; this.queue = []; this.bombs = []; this.say = null; this.swipe = null; this.caught = false; this.drag = 0; this.low = 0; this.rx = 0; this.ry = -RIDE; this.mood = Math.round(this.g.camera); this.sound('bananaEscape');
  }
  go(st) { this.mood++; this.st = st; this.t = 0; this.x0 = this.x; this.y0 = this.y; }
  talk(text, dur = 66) { this.say = { text, t: 0, dur: Math.max(dur, lifeOf(text)) }; }
  sound(n) { this.train.sound(n); }
  get face() { if (HEAD.includes(this.st)) return this.st === 'cling' && this.t < 20 ? 'shock' : 'cross'; return this.st === 'up' && this.t < 30 || this.st === 'laugh' && this.mocked || this.st === 'bye' ? 'cross' : this.caught ? 'glad' : null; }
  get pose() {
    const { st, t } = this; if (st === 'cling') return 'hold'; if (st === 'orbit' || st === 'nag') return 'laugh'; if (st === 'swoop') return t < this.R.swoop * 0.82 ? 'dive' : 'hover'; if (st === 'hold') return 'hold'; if (st === 'drop') return 'drop';
    if (st === 'laugh' || st === 'bye') return 'laugh'; if (st === 'hang') return t < 12 ? 'hover' : 'laugh'; if (st === 'caught') return 'startled'; if (st === 'spin') return 'dizzy'; if (st === 'flee') return 'panic'; if (st === 'come') return 'dive'; return 'hover';
  }
  /** พักทันที (เข้ามินิเกม/เส้นชัย): เก็บกล้วยทั้งหมด แล้วตัวมันบินออกจากจอ */
  rest() { for (const q of this.bombs) if (q.o) pull(this.g.level, q.o); this.bombs = []; this.queue = []; this.say = null; this.swipe = null; if (this.caught && !this.gave) this.give(); if (!['flee', 'leave'].includes(this.st)) this.go(this.caught ? 'flee' : 'leave'); }
  give() { this.gave = true; if (this.R.give) return this.R.give(this.x, this.y + 10); gifts(this.train, this.x + this.g.camera, this.y + 10, this.R.gift); }

  // ── เกาะแกะน้องตอนมาถึง ──
  get onHead() { return HEAD.includes(this.st); }
  /** โลกเดินช้าลงเท่าไหร่ (1 = ปกติ) */
  get slowK() { return 1 - (1 - this.R.slow) * ease(this.drag); }
  /** กลางหัวน้องด้านบน: ตามตอนกระโดด/หมอบ แต่ไม่ตามลงน้ำ */
  get head() { const r = this.train; return [r.cx + 6 - this.low * 5 + this.tilt * 72, Math.min(r.midY, GROUND_Y - 36) - 36 + this.low * 16]; }
  /** น้ำหนักที่กดลงบนหัวตอนขย่ม 0..1 */
  get press() { return this.st === 'cling' ? (1 - Math.abs(Math.sin(this.t * PAT))) ** 3 : 0; }
  /** น้องเอนหลังเพราะหนัก · มันไปแล้วก็สะบัดหัว */
  get tilt() { return this.st === 'up' && this.t < 28 ? Math.sin(this.t * 0.85) * 0.07 * (1 - this.t / 28) : ease(this.drag) * (Math.sin(this.f * 0.2) * 0.02 - 0.045); }
  /** เอนตัวน้อง (เรียกก่อนวาดน้อง) */
  lean(c) { if (!this.drag && this.st !== 'up') return; const x = this.train.cx, y = this.g.player.y, k = this.press * 0.05; c.translate(x, y); c.rotate(this.tilt); c.scale(1 + k, 1 - k); c.translate(-x, -y); }
  /** อยู่หน้าตัวน้องไหม (ตอนบินวน ครึ่งหลังอยู่ข้างหลังหัว) */
  get front() { const { st } = this; return st === 'orbit' ? Math.cos(this.turn) >= 0 : this.onHead || st === 'swoop' || (st === 'up' || st === 'leave') && this.x < this.train.cx + 90; }
  /** มุมที่บินวนไปแล้ว: เริ่มหน้าหัว วนไปข้างหลัง แล้วจบที่ข้างแก้ม */
  get turn() { const k = clamp(this.t / this.R.orbit); return (k * k * (3 - 2 * k) * 0.5 + k * 0.5) * Math.PI * 2.5; }
  stepHead(dt) {
    const { st, t } = this, F = this.R, a = this.turn, [x, y] = st === 'cling' ? [0, -RIDE - Math.abs(Math.sin(t * PAT)) * 6] : st === 'orbit' ? [Math.sin(a) * ROUND, -RIDE - 10 * (1 - Math.cos(a))] : [ROUND - 8 - Math.abs(Math.sin(t * 0.3)) * 14, -14], k = Math.min(1, (st === 'orbit' ? 0.5 : 0.34) * dt);
    this.rx += (x - this.rx) * k; this.ry += (y - this.ry) * k; const h = this.head; this.x = h[0] + this.rx; this.y = h[1] + this.ry; this.seen = this.train.midY;
    this.rot = st === 'cling' ? Math.sin(t * PAT / 2 + 0.6) * 0.15 : st === 'orbit' ? Math.cos(a) * 0.16 : -0.14 + Math.sin(t * 0.3) * 0.05;
    if (st === 'cling') { const n = Math.floor(t * PAT / Math.PI); if (n !== this.pats) { this.pats = n; this.sound('bounce'); } }
    if (this.quick || t >= F[st]) {
      if (st === 'cling' && !this.quick) { this.talk(this.L.nag, F.orbit + F.nag - 8); this.sound('nobleGiggle'); this.go('orbit'); } else if (st === 'orbit' && !this.quick) { this.sound('sweetPeek'); this.go('nag'); } else { this.say = null; this.sound('swish'); this.go('up'); }
    }
  }
  /** เหงื่อกระเด็นตอนน้องวิ่งหนัก ๆ */
  drawSweat(c) {
    const [x, y] = this.head, a = clamp(this.drag * 2 - 1); for (let i = 0; i < 3; i++) {
      const k = (this.f / 34 + i / 3) % 1, d = i === 1 ? 1 : -1, s = 0.7 + (i % 2) * 0.25; c.save(); c.globalAlpha *= a * clamp(k * 6) * clamp((1 - k) * 3); c.translate(x + d * (24 + k * 22), y + 20 - Math.sin(k * 2.4) * 20 + k * 8 + i * 3); c.rotate(d * (0.9 - k * 0.7)); c.scale(s, s);
      c.beginPath(); c.moveTo(0, -8); c.bezierCurveTo(2, -4, 5, -1, 5, 3); c.arc(0, 3, 5, 0, Math.PI); c.bezierCurveTo(-5, -1, -2, -4, 0, -8); c.closePath(); c.fillStyle = '#9BE4FF'; c.fill(); c.lineWidth = 1.5; c.lineJoin = 'round'; c.strokeStyle = '#3B8FC4'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-1.8, 2.6, 1.1, 1.8, 0.3, 0, TAU); c.fill(); c.restore();
    }
  }

  // ── กล้วย ──
  /** หาจุดทิ้งข้างหน้า: ที่โล่งพอ ไม่ทับของเดิม · คืน 'end' เมื่อใกล้ปลายทางเกินไป */
  aim() {
    const g = this.g, w = PROP_OBSTACLES[PEEL].w, x = g.camera + this.R.at[this.round] + this.R.hold * SPEED.run + DRIFT, end = endOf(g), ok = (v) => v < end && roomFor(g.level, v - w / 2, w, starsOf(g));
    if (x > end) return 'end'; if (!ok(x)) return null; const list = [x]; if (this.R.rounds[this.round] > 1 && ok(x + TWIN)) list.push(x + TWIN); return list;
  }
  release() { const q = this.queue.shift(), [, dy] = fruitAt(S); q.st = 'fall'; q.t = 0; q.y0 = this.y + dy; this.sound('bananaDrop'); this.go('drop'); }
  stepBombs(dt) {
    const g = this.g, w = PROP_OBSTACLES[PEEL].w;
    this.bombs = this.bombs.filter((q) => {
      q.t += dt; const k = clamp(q.t / this.R.fall);
      if (q.st === 'fall') {
        q.px = q.x - DRIFT * (1 - k) ** 2; q.py = mix(q.y0, GROUND_Y - 13, k ** 1.9);
        if (k >= 1) { q.st = 'live'; q.t = 0; Object.assign(q, plant(g.level, q.x - w / 2, PEEL)); this.sound('bananaPeelDrop'); g.shake = Math.max(g.shake, 4); g.particles.burst(q.x, GROUND_Y - 8, 12, 'goldfish', 6, '#FFE14A'); g.particles.dust(q.x, GROUND_Y - 2, 6); }
      }
      if (q.st === 'live') {
        const u = clamp(q.t / this.R.open), b = Math.cos(u * Math.PI * 1.5) * (1 - u), o = q.o; o.rise = u < 1 ? [1 + b * 0.35, 1 - b * 0.72] : null; liftFish(q.fish, u);
        if (!q.hit && (o.smashed || touching(g, o))) { q.hit = true; if (o.smashed) this.talk(this.L.block, 60); else { this.hits++; this.mock = true; pull(g.level, o); q.st = 'kick'; q.t = 0; this.sound('bananaPeelHit'); return true; } }
        if (o.smashed) return false;
        if (o.x + o.w < g.player.box.x + g.camera - 6) { q.st = 'fade'; q.t = 0; }
      } else if (q.st === 'fade') { const u = clamp(q.t / 22); q.o.rise = [1 - u * 0.5, 1 - ease(u)]; if (u >= 1) { pull(g.level, q.o); return false; } }
      else if (q.st === 'kick') return q.t < 44;
      return true;
    });
  }

  // ── ตะปบ ──
  /** น้องกระโดดอยู่และตัวถึงกัน */
  get reached() { const p = this.g.player, b = p.box; return !p.onGround && Math.hypot(this.x - clamp(this.x, b.x, b.x + b.w), this.y - clamp(this.y, b.y, b.y + b.h)) < REACH; }
  grab() {
    const g = this.g, p = g.player; this.caught = true; this.train.caught++; this.say = null; this.swipe = { t: 0, x: this.x - 6, y: this.y + 4 }; p.vy = Math.min(p.vy, -5.5);
    g.shake = 7; g.particles.burst(this.x + g.camera, this.y, 18, 'goldfish', 7, '#FFE14A'); this.sound('claw'); this.sound('sweetCatch'); this.go('caught');
  }

  // ── จังหวะของตัวมัน ── คืน true = จบแล้ว
  step(dt) {
    const g = this.g, cam = g.camera, F = this.R; this.f += dt; this.t += dt; const t = this.t; if (this.say && (this.say.t += dt) > this.say.dur) this.say = null; if (this.swipe && (this.swipe.t += dt) > 14) this.swipe = null;
    this.stepBombs(dt); const float = (x, y, k = 0.09) => { this.x += (x + Math.sin(this.f * 0.05) * 14 - this.x) * k * dt; this.y += (y + Math.sin(this.f * 0.07) * 7 - beat(this.pose, this.f) * 2 - this.y) * (k + 0.04) * dt; }, home = this.R.at[Math.min(this.round, 2)];
    this.drag = clamp(this.drag + (this.onHead ? dt / 10 : -dt / 22)); this.low += ((g.player.sliding ? 1 : 0) - this.low) * Math.min(1, 0.3 * dt);
    if (['come', 'hang', 'back'].includes(this.st) && this.reached) { this.grab(); return false; }
    if (this.st === 'swoop') {          // โฉบลงต่ำแล้วเชิดขึ้น หล่นปุ๊ลงบนหัวน้อง
      const k = clamp(t / F.swoop), u = 1 - (1 - k) ** 1.4, [hx, hy] = this.head, B = (a, b, c, d) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
      this.x = B(VIEW.W + 90, 700, 340, hx); this.y = B(20, 330, 60, hy - RIDE); this.rot = Math.sin(k * Math.PI) * -0.12; if (!this.hi && k > 0.3) { this.hi = true; this.sound('swish'); }
      if (k >= 1) { this.rx = 0; this.ry = -RIDE; this.pats = 0; this.seen = this.train.midY; g.shake = Math.max(g.shake, 3); g.particles.burst(cam + hx, hy, 8, 'goldfish', 4, '#FFE14A'); this.talk(this.L.hello, this.R.cling - 6); this.sound('bounce'); this.sound('bananaChuckle'); this.go('cling'); }
    } else if (this.onHead) this.stepHead(dt);
    else if (this.st === 'up') {          // เล่นพอแล้ว ถีบหัวน้องขึ้นไปบินนำ
      const k = ease(clamp(t / F.up)); this.x = mix(this.x0, this.R.at[0], k); this.y = mix(this.y0, this.R.high, k) - Math.sin(k * Math.PI) * 26; this.rot = Math.sin(k * Math.PI) * 0.2; if (t >= F.up) { this.rot = 0; this.talk(this.L.go, 58); this.sound('bananaChuckle'); this.go('laugh'); }
    } else if (this.st === 'laugh') { float(home, this.R.high); if (t >= F.laugh) { this.mocked = false; this.go('fly'); } }
    else if (this.st === 'fly') {
      float(home, this.R.high); this.idle += dt;
      if (this.mock && t > 4) { this.mock = false; this.mocked = true; this.talk(this.L.hit[(this.hits - 1) % 3], 58); this.sound('nobleGiggle'); this.go('laugh'); }
      else if (this.round < F.rounds.length) {
        const at = t > 14 ? this.aim() : null; if (at === 'end' || this.idle > F.wait) { this.round = F.rounds.length; this.idle = 0; }
        else if (at) { this.idle = 0; this.queue = at.map((x) => ({ x, st: 'mark', t: 0 })); this.bombs.push(...this.queue); this.talk(this.L.hold[at.length > 1 ? 2 : this.round % 2], 56); this.sound('bananaPluck'); this.go('hold'); }
      } else if (!this.bombs.length) {
        const here = cam + this.train.cx; if (this.idle > F.wait || here + SPAN[1] > endOf(g) + 300 || this.pass >= F.passes) { this.talk(this.L.bye, 70); this.sound('nobleGiggle'); this.go('bye'); }
        else if (t > 16 && openAir(g.level, here + SPAN[0], here + SPAN[1])) { this.idle = 0; this.talk(this.L.tease[this.pass % 3], 48); this.sound('swish'); this.go('come'); }
      }
    } else if (this.st === 'hold') { float(home, this.R.high - 4); if (cam + this.x >= this.queue[0].x - DRIFT) this.release(); }
    else if (this.st === 'drop') { float(home, this.R.high - 14, 0.12); if (t >= 24) { if (this.queue.length) this.go('hold'); else { this.round++; if (this.round < F.rounds.length) { this.sound('bananaChuckle'); this.go('laugh'); } else this.go('fly'); } } }
    else if (this.st === 'come') { const k = ease(clamp(t / F.come)); this.x = mix(this.x0, this.R.low[0], k); this.y = mix(this.y0, this.R.low[1], k) + Math.sin(k * Math.PI) * 26; if (t >= F.come) { this.go('hang'); this.sound('nobleGiggle'); } }
    else if (this.st === 'hang') { this.x = this.R.low[0] + Math.sin(t * 0.09) * 9; this.y = this.R.low[1] + Math.sin(t * 0.13) * 6; if (t >= F.hang) { this.pass++; if (this.pass < F.passes) this.talk(this.L.miss, 40); this.go('back'); } }
    else if (this.st === 'back') { const k = ease(clamp(t / F.back)); this.x = mix(this.x0, home, k); this.y = mix(this.y0, this.R.high, k); if (t >= F.back) this.go('fly'); }
    else if (this.st === 'caught') { const k = back(clamp(t / 9)); this.x = this.x0 + 44 * k + Math.sin(t * 2.4) * 2; this.y = this.y0 - 12 * k; this.rot = 0.12 * k; if (t >= F.caught) { this.sound('nobleSpin'); this.go('spin'); } }
    else if (this.st === 'spin') {          // กระเด็นหมุนติ้ว แล้วค่อย ๆ ช้าลงจนเห็นตามึน
      const k = clamp(t / F.spin), u = 1 - (1 - k) ** 2.4; this.x = mix(this.x0, 560, u); this.y = mix(this.y0, 170, u) - Math.sin(clamp(k * 1.3) * Math.PI) * 38; this.rot = TAU * 3 * u + Math.sin(t * 0.16) * 0.16 * k;
      if (t > 10 && !this.gave) this.give(); if (!this.cried && t > 34) { this.cried = true; this.talk(this.L.dizzy, 50); } if (k >= 1) { this.rot = 0; this.talk(this.L.flee, 40); this.sound('startle'); this.go('flee'); }
    } else if (this.st === 'bye') { float(home, this.R.high); if (t >= 62) { this.sound('swish'); this.go('leave'); } }
    else { const v = Math.min(9, t * 0.22); this.x += v * dt; this.y -= Math.min(2.4, t * 0.06) * dt; this.rot = this.st === 'flee' ? -0.12 : 0.1; if (this.x > VIEW.W + 120) return !this.bombs.length; }
    return false;
  }

  // ── วาด ──
  get look() { const x = this.train.cx + 6 - this.x, y = this.train.midY - 20 - this.y, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 30); return [x / d * k, y / d * k]; }
  /** เงาบนพื้นเข้มขึ้นเรื่อย ๆ ก่อนกล้วยตก + วงเตือน */
  drawMark(c, q) {
    const cam = this.g.camera, x = q.x - cam; if (x > VIEW.W + 70) return; const left = q.st === 'fall' ? (1 - clamp(q.t / this.R.fall)) * 0.3 : 0.3 + clamp((q.x - DRIFT - cam - this.x) / 330) * 0.7, k = 1 - left, f = this.f, w = 24 + k * 16; this.g.hush?.push([x - 56, x + 56]);
    c.save(); c.fillStyle = `rgba(60,34,8,${0.16 + k * 0.34})`; c.beginPath(); c.ellipse(x, GROUND_Y + 3, w * (0.7 + k * 0.3), 7 * (0.7 + k * 0.3), 0, 0, TAU); c.fill();
    const r = 1 + left * 0.55 + Math.sin(f * (0.3 + k * 0.3)) * 0.04; c.globalAlpha *= clamp(k * 3); for (const [lw, col] of [[4.4, '#8A3B00'], [2.2, '#FFE14A']]) { c.strokeStyle = col; c.lineWidth = lw; c.setLineDash([10, 7]); c.lineDashOffset = -f * 0.8; c.beginPath(); c.ellipse(x, GROUND_Y + 3, 42 * r, 11 * r, 0, 0, TAU); c.stroke(); }
    c.restore();
  }
  /** ตัวมัน (ตอนเกาะหัว ขยับตามความสูงน้องที่วาดจริงในเฟรมนั้น) */
  body(c) {
    const f = this.f, { st, t } = this, daze = st === 'spin' && t > 26, up = [this.x + 10, this.y - 38]; if (daze) drawDaze(c, ...up, f, S, false);
    const jolt = st === 'caught' ? 1 + Math.sin(clamp(t / 10) * Math.PI) * 0.16 : 1 + this.press * 0.07, y = this.onHead ? Math.min(this.train.midY, GROUND_Y - 36) - Math.min(this.seen, GROUND_Y - 36) : 0; c.save(); c.translate(this.x, this.y + y); c.scale(jolt, 2 - jolt);
    drawFlyer(c, 0, 0, { pose: this.pose, t: f, s: S, rot: this.rot, look: this.look, grab: st === 'cling' ? 0 : st === 'hold' ? back(clamp(t / this.R.grab)) : 1, let: st === 'drop' ? t / 24 : 1, mood: this.mood, v: st === 'hang' ? t - 12 : t }); c.restore();
    if (daze) drawDaze(c, ...up, f, S, true);
  }
  /** ชั้นหลังตัวน้อง */
  draw(c) {
    const cam = this.g.camera, f = this.f, { st, t } = this; for (const q of this.bombs) if (q.st === 'mark' || q.st === 'fall') this.drawMark(c, q);
    for (const q of this.bombs) {
      if (q.st === 'fall') { const k = clamp(q.t / this.R.fall); drawFruit(c, q.px - cam, q.py, { s: S * mix(1, 1.34, ease(k)), rot: Math.sin(k * 3.4) * 0.3 }); }
      else if (q.st === 'kick') { const d = PROP_OBSTACLES[PEEL], k = q.t / 44; c.save(); c.globalAlpha *= clamp((1 - k) * 3); c.translate(q.x - cam + q.t * 5.4, GROUND_Y - 24 - Math.sin(k * Math.PI) * 96); c.rotate(q.t * 0.22); PROP_ART[PEEL](c, -d.w / 2, -d.h / 2, d.w, d.h); c.restore(); }
    }
    if (st === 'hang' || st === 'come' && t > this.R.come * 0.6) {          // วงแสงบอกว่าตอนนี้ตะปบถึง
      const k = st === 'hang' ? clamp(t / 8) * clamp((this.R.hang - t) / 10) : 0.4, r = 56 + Math.sin(f * 0.2) * 3, g = c.createRadialGradient(this.x, this.y, 14, this.x, this.y, r); g.addColorStop(0, 'rgba(255,240,150,.75)'); g.addColorStop(1, 'rgba(255,226,90,0)');
      c.save(); c.globalAlpha *= k; c.fillStyle = g; c.beginPath(); c.arc(this.x, this.y, r, 0, TAU); c.fill(); c.lineCap = 'round'; c.setLineDash([12, 14]); c.lineDashOffset = -f; for (const [lw, col] of [[5, '#E9791B'], [2.4, '#FFF3A8']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(this.x, this.y, r - 3, 0, TAU); c.stroke(); } c.restore();
    }
    if (!this.front) this.body(c);
  }
  /** ชั้นหน้าตัวน้อง: ตัวมันตอนเกาะหัว รอยตะปบ ป้ายบอกจังหวะ กล่องคำพูด */
  drawFront(c) {
    const { st, t, swipe: w } = this; if (this.front) this.body(c); if (this.drag > 0.5) this.drawSweat(c);
    if (w) { const k = clamp(w.t / 8), a = clamp((14 - w.t) / 6); c.save(); c.globalAlpha *= a; c.translate(w.x, w.y); c.rotate(-0.55); c.lineJoin = 'round';          // รอยเล็บสามเส้น หัวท้ายเรียวแหลม
      for (const j of [-1, 0, 1]) { const L = 30 - Math.abs(j) * 7, y1 = mix(-L, L, back(k)), m = (y1 - L) / 2, bow = 9 * k; c.beginPath(); c.moveTo(j * 14, -L); c.quadraticCurveTo(j * 14 + bow + 7, m, j * 14, y1); c.quadraticCurveTo(j * 14 + bow - 3, m, j * 14, -L); c.closePath(); c.strokeStyle = '#E9791B'; c.lineWidth = 3.6; c.stroke(); c.fillStyle = '#FFFDF2'; c.fill(); }
      c.restore(); }
    if (st === 'hang') { const k = clamp(t / 9) * clamp((this.R.hang - t) / 8), z = back(clamp(t / 12)) * (1 + Math.sin(t * 0.24) * 0.03); c.save(); c.globalAlpha *= k; c.translate(this.x + 134, this.y - 26); c.scale(z, z); jelly(c, 160, 38, 'gold'); label(c, 'กระโดดตะปบ!', 19, '#6B3208', 'rgba(255,255,255,.6)'); c.restore(); }
    if (this.say && this.onHead) { const [x, y] = this.head; drawSay(c, this.say, { x: x + 112, y: Math.max(this.R.top, y - 104), tx: this.x + 16, ty: this.y - 34, tone: 'sun', f: this.f }); }
    else if (this.say && st !== 'hang') { const low = ['come', 'back'].includes(st); drawSay(c, this.say, { x: this.x + (low ? 70 : -56), y: Math.max(this.R.top, this.y - 88), tx: this.x + (low ? 6 : -8), ty: this.y - 44, tone: 'sun', f: this.f }); }
  }
}
