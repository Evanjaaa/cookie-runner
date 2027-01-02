/**
 * เจ้ากล้วยยามจอมโวยวาย — ลูกสมุนป่วนของด่าน 4 ผู้พิทักษ์ประตูราชากล้วย (ผู้ใช้ออกแบบ 30 ธ.ค. 2026)
 *   ยืนเฝ้าป้อมยาม (post) → กระโดดออกมาขวาง (hop) → ยกมือห้าม (halt) → ถอยหลังนำหน้าน้อง (idle) → สูดลม (inhale) → เป่าแตร (blow) → รอดูผล (watch)
 *   คลื่นพลังมี 3 ระดับ (render/horn-wave.js LANES): ต่ำ = กระโดด · กลาง = หมอบ · สูง = วิ่งตามปกติ
 *   หลบได้ครบ need ครั้ง (สะสม โดนแล้วไม่เริ่มนับใหม่) → โมโห (angry) → สูดลมเต็มที่ (suck) → แตรอัดแน่น คลื่นย้อนกลับ (jam) → กระเด็น หมวกเอียง ทำปลาหล่น (flung)
 *     → ตกใจ แตรหล่น (shock) → วิ่งหนี (flee) เข้าป้อมประตูปราสาท (enter) → ปิดประตูฟ้องราชากล้วย (tell)
 *   โดนครบ hits ครั้ง = มันได้ใจ เดินไปอวดท่านราชา · เป่าครบ casts ครั้งหรือใกล้ลานมินิเกมแล้วยังหลบไม่ครบ = เดินกลับเข้าปราสาทเอง (bye) ไม่เสียอะไรเพิ่ม
 * โดนคลื่น = เสียหัวใจตามปกติ (level.hazards ชนิด 'wave' ใช้กติกาเดียวกับของอันตรายอื่นทุกข้อ) · ปลาปักเป้ารับแทนได้
 * พิกัด: ตัวมันกับคลื่น = จอ · ป้อมยาม ป้อมประตู แตรที่หล่น = สนาม · FishTrain เป็นคนเรียก step / drawBack / draw / drawFront
 */
import { GROUND_Y, SPEED, VIEW } from './config.js';
import { back, clamp, countRoom, drawSay, ease, endOf, gifts, liftFish, mix, near, openAir, roomFor, shiftFish, starsOf, touching } from './minion-kit.js';
import { lifeOf } from './banana-lines.js';
import { wayAt } from './minion-path.js';
import { drawFort, drawSentryBox } from './render/castle-post.js';
import { bellAt, drawGuard, drawHorn, mouthAt } from './render/horn-guard.js';
import { frameAt, heldAt, WIND } from './render/horn-act.js';
import { drawBlast, drawHint, drawLane, drawRecoil, drawSuck, drawWave, LANES } from './render/horn-wave.js';
import { jelly, label } from './render/mini-banner.js';

/** need = หลบกี่ครั้งถึงโมโห · casts = เป่าสูงสุดกี่ครั้ง · hits = โดนครบเท่านี้มันเลิก · gift = ปลาที่ทำหล่น · speed/faster = คลื่นเร็วเท่าไหร่ (เทียบจอ) เร็วขึ้นทีละเท่าไหร่ · ที่เหลือเป็นเฟรม (60 = 1 วินาที) */
export const GUARD = { need: 3, casts: 6, hits: 3, gift: 15, speed: 8, faster: 0.35, hop: 34, halt: 62, inhale: 48, blow: 28, laugh: 50, angry: 66, suck: 66, jam: 44, flung: 46, shock: 38, enter: 24, shut: 16, bye: 62, wait: 420 };
const AT = 742, S = 1, SPAWN = 6, HALF = 17, FLIP = 8, TAU = Math.PI * 2, ORDER = ['low', 'mid', 'high'];
const LINES = { see: 'ใครน่ะ!', halt: 'หยุด! ห้ามผ่าน!', hit: ['ฮ่า ๆ เจอแตรข้าเข้าไป!', 'บอกแล้วว่าห้ามผ่าน!', 'เก่งซะเมื่อไหร่ล่ะ!'], miss: ['ฮึ่ย! ฟลุกล่ะสิ!', 'หลบอีกแล้วเรอะ!'], block: 'ขี้โกง! มีปลาช่วย!', angry: 'โอ๊ยยย! โมโหแล้วนะ!', suck: 'คราวนี้เป่าสุดแรงเลย!', shock: 'ว้ากก! แตรข้า!', flee: 'ท่านราชาช่วยด้วย!', bye: 'ชิ! ไปฟ้องท่านราชาดีกว่า!', proud: 'ฮ่า ๆ ไปอวดท่านราชาดีกว่า!', tell: ['ท่านราชา! เจ้าแมวบุกมาแล้ว!', 'ท่านราชา! มีแมวดื้ออยู่หน้าประตู!', 'ท่านราชา! ข้าเก่งไหมล่ะ!'] };
const speedOf = (R, n) => R.speed + R.faster * n;
/** จากเริ่มสูดลมจนคลื่นถึงตัวน้อง น้องวิ่งไปไกลเท่าไหร่ */
const lead = (R, n, cx) => (R.inhale + SPAWN + (R.at + bellAt(0)[0] - cx) / speedOf(R, n)) * SPEED.run;
/** จากจุด from ถึงปลายทาง end เป่าแตรได้ราวกี่ครั้ง (หน้าออกแบบด่าน) */
export const waveRoom = (scene, from, end, stars = []) => countRoom(scene, from, end, stars, { first: 2040, next: 960, wait: GUARD.wait * SPEED.run, max: GUARD.casts, w: 40 });

export class HornGuard {
  /** rules = ปรับกติกาเฉพาะสนาม (สนามบอสด่าน 5 ใช้ throne-mini.js) · ไม่ส่ง = กติกาด่าน 4 ตามเดิม */
  constructor(train, rules) {
    this.R = { ...GUARD, at: AT, hint: 468, ...rules }; this.L = { ...LINES, ...rules?.lines }; this.train = train; this.g = train.g; this.f = 0; this.st = 'post'; this.t = 0; this.y = 0; this.rot = 0; this.s = S; const L = this.g.level, x0 = this.g.camera + VIEW.W + 110;
    let x = x0; while (x < x0 + 700 && !openAir(L, x - 70, x + 70)) x += 20; this.box = x < x0 + 700 ? x : x0; this.x = this.box - this.g.camera;
    this.win = 0; this.casts = 0; this.hits = 0; this.idle = 0; this.bag = []; this.told = {}; this.wave = null; this.horn = null; this.fort = null; this.say = null; this.pop = null; this.blast = null; this.clip = { clip: 'stand', u: 0, from: 1 }; this.flip = null;
    if (this.R.arena) { this.box = this.g.camera; this.x = VIEW.W + 80; this.go('hop'); }          // สนามบอสไม่มีป้อมยาม: กระโดดเข้ามาจากขอบขวา
  }
  go(st) {
    const was = this.act, side = this.side; this.st = st; this.t = 0; this.x0 = this.x; this.y0 = this.y; const n = frameAt(this.clip);
    const clip = { blow: 'blow', suck: 'wind', jam: 'jam', bye: 'gloat', idle: n === 1 ? null : 'home', angry: 'stand' }[st]; if (clip) this.play(clip); if (this.calm && this.clip.clip !== 'stand') this.clip = { clip: 'stand', u: 0, from: 1 };
    if (this.side !== side && this.side !== 'hurt') this.flip = { t: 0, act: was };
  }
  /** เล่นคลิปใหม่ต่อจากเฟรมที่ค้างอยู่ (horn-act.js CLIP) */
  play(clip) { this.clip = { clip, u: 0, from: frameAt(this.clip), was: heldAt(this.clip) }; }
  /** หันไปทางไหน/ใช้ภาพชุดไหน: เปลี่ยนเมื่อไหร่ = พลิกตัว */
  get side() { const { st } = this; return st === 'hop' || st === 'halt' ? 'stop' : this.homing ? 'home' : ['flung', 'shock', 'flee', 'enter', 'leave', 'tell'].includes(st) ? 'hurt' : 'front'; }
  /** เดินกลับปราสาทแบบไม่ได้แพ้ */
  get homing() { return ['flee', 'enter', 'tell'].includes(this.st) && this.calm || this.st === 'leave' && !this.beaten; }
  talk(text, dur = 66) { this.say = { text, t: 0, dur: Math.max(dur, lifeOf(text)) }; }
  sound(n) { this.train.sound(n); }
  get beaten() { return this.win >= this.R.need; }
  get proud() { return this.hits >= this.R.hits; }
  get foot() { return GROUND_Y + this.y; }
  get face() { return this.st === 'laugh' || this.st === 'bye' ? 'cross' : ['flung', 'shock', 'flee', 'enter'].includes(this.st) && this.beaten ? 'glad' : null; }
  /** พักทันที (เข้ามินิเกม/เส้นชัย): เก็บคลื่น แล้ววิ่งออกจากจอ */
  rest() { this.dropWave(); this.say = null; this.pop = null; if (this.beaten && !this.gave) this.give(); if (!['leave', 'tell'].includes(this.st)) this.go('leave'); }
  give() { this.gave = true; if (this.R.give) return this.R.give(this.x, GROUND_Y - 60 + this.y); gifts(this.train, this.x + this.g.camera, GROUND_Y - 60 + this.y, this.R.gift); }

  // ── คลื่น ──
  /** เป่าตอนนี้แล้วน้องจะเจอคลื่นตรงไหน: ที่โล่งพอไหม · คืน 'end' เมื่อใกล้ปลายทางเกินไป */
  aim() { const g = this.g, x = g.camera + this.train.cx + lead(this.R, this.casts, this.train.cx); return x > endOf(g) ? 'end' : roomFor(g.level, x - 20, 40, starsOf(g)) ? x : null; }
  /** สามครั้งแรกได้เจอครบทั้งสามระดับ หลังจากนั้นสุ่มไม่ซ้ำกับครั้งก่อน */
  pick() { if (!this.bag.length) { this.bag = ORDER.filter((k) => k !== this.last).sort(() => Math.random() - 0.5); if (!this.last && this.bag[0] === 'high') this.bag.push(this.bag.shift()); } return (this.last = this.bag.shift()); }
  dropWave() { const w = this.wave; if (w?.h) this.g.level.hazards = this.g.level.hazards.filter((h) => h !== w.h); this.wave = null; }
  stepWave(dt) {
    const g = this.g, w = this.wave; if (!w) return; const L = LANES[w.id], b = g.player.box; w.t += dt;
    if (w.st === 'burst') { if (w.t > 16) this.wave = null; return; }
    if (w.h && !w.done && (w.h.smashed || touching(g, w.h))) {          // เกมคิดผลการชนของเฟรมนี้ไปแล้ว: หัวใจลด = โดน · ไม่ลด = มีอะไรรับแทน
      w.done = true; const hit = g.lives < w.lives, puff = !hit && (w.h.smashed || this.train.lead?.st === 'puff');
      if (hit || puff) { g.level.hazards = g.level.hazards.filter((h) => h !== w.h); w.st = 'burst'; w.t = 0; this.hits += hit; this.result(hit ? 'hit' : 'block'); return; }
      this.result('pass');
    }
    const [bx, by] = bellAt(L.aim, S), k = ease(clamp(w.t / 13)); w.x -= w.v * dt; w.s = mix(0.22, 1, k); w.y = mix(GROUND_Y + by, L.y + L.h / 2, k);
    if (!w.h && w.x < this.train.cx + 200) { w.h = { kind: 'wave', x: 0, y: L.y, w: HALF * 2, h: L.h, guided: true }; w.lives = g.lives; g.level.hazards.push(w.h); }
    if (w.h) w.h.x = g.camera + w.x - HALF;
    if (!w.done && w.x + HALF < b.x - 8) { w.done = true; this.result('dodge'); }
    if (w.x < -90) this.dropWave();
  }
  result(r) {
    if (r === 'dodge') { this.win++; this.pop = { n: this.win, t: 0 }; this.sound(this.beaten ? 'missionDone' : 'sweetBell'); if (!this.beaten) this.talk(this.L.miss[(this.win - 1) % 2], 58); }
    if (r === 'block') this.talk(this.L.block, 62);
    if (r === 'hit') { this.talk(this.L.hit[(this.hits - 1) % 3], 62); this.sound('nobleGiggle'); this.go('laugh'); } else if (this.st === 'watch' || this.st === 'blow') this.go('idle');
  }

  // ── ป้อมประตู ──
  /** หาที่ตั้งป้อมประตูข้างหน้า: พื้นเรียบ ไม่มีหลุมหรือพื้นลอย ช่องประตูไม่โดนอะไรบัง · ใกล้ปลายทางเกินไป = ไม่มีป้อม วิ่งออกจอเลย */
  build() {
    if (this.R.arena) return;
    const g = this.g, L = g.level, flat = (x) => ![L.pits, L.plats].some((l) => l.some((o) => near(o, x - 180, x + 180))) && !L.obstacles.some((o) => !o.smashed && near(o, x - 74, x + 74)), from = g.camera + VIEW.W + 215, end = Math.min(from + 1500, endOf(g) + 60);
    for (let x = from; x < end; x += 20) if (flat(x)) { this.fort = { x, open: 1 }; return; }
  }
  /** จุดตกหลังกระเด็น: พื้นว่าง */
  land() { const g = this.g, cam = g.camera + this.R.flung * SPEED.run, x = [860, 820, 900, 780, 740].find((v) => openAir(g.level, cam + v - 34, cam + v + 34)); return x ?? 860; }

  // ── จังหวะของตัวมัน ── คืน true = จบแล้ว
  step(dt) {
    const g = this.g, cam = g.camera, F = this.R; this.f += dt; this.t += dt; this.clip.u += dt; if (this.flip && (this.flip.t += dt) >= FLIP) this.flip = null; const t = this.t; if (this.say && (this.say.t += dt) > this.say.dur) this.say = null; if (this.pop && (this.pop.t += dt) > 62) this.pop = null; if (this.blast && (this.blast.t += dt) > 28) this.blast = null;
    this.stepWave(dt); this.stepHorn(dt); const wade = () => { const u = wayAt(g.level, cam + this.x).up; this.y += (-u - this.y) * Math.min(1, 0.34 * dt); }, hold = (x) => { this.x += (x - this.x) * 0.1 * dt; wade(); };
    if (this.st === 'post') { this.x = this.box - cam; if (!this.saw && this.x < 930) { this.saw = true; this.talk(this.L.see, 30); this.sound('startle'); } if (this.x < 690) { this.sound('mobJump'); this.go('hop'); } }
    else if (this.st === 'hop') {
      const k = clamp(t / F.hop); this.x = mix(this.x0, this.R.at, ease(k)); this.y = -Math.sin(k * Math.PI) * 88 - wayAt(g.level, cam + this.x).up * k; this.rot = Math.sin(k * Math.PI) * -0.16;
      if (k >= 1) { this.rot = 0; g.particles.dust(cam + this.x, GROUND_Y - 2, 8); g.shake = Math.max(g.shake, 4); this.talk(this.L.halt, F.halt); this.sound('guardShout'); this.go('halt'); }
    } else if (this.st === 'halt') { hold(this.R.at); if (t >= F.halt) this.go('idle'); }
    else if (this.st === 'idle') {
      hold(this.R.at); this.idle += dt; if (this.beaten) { if (t > 22 && !this.wave) { this.say = null; this.talk(this.L.angry, F.angry); this.sound('hornFume'); this.go('angry'); } return false; }
      const at = t > 12 && !this.wave ? this.aim() : null; if ((this.casts >= F.casts || this.proud) && !this.wave || at === 'end' || this.idle > F.wait) { this.talk(this.proud ? this.L.proud : this.L.bye, F.bye); this.sound('nobleGiggle'); this.build(); this.go('bye'); }
      else if (at) { this.idle = 0; this.lane = this.pick(); this.casts++; this.moved = shiftFish(g.level, at, { low: 'over', mid: 'under', high: 'run' }[this.lane]); this.sound('hornInhale'); this.go('inhale'); }
    } else if (this.st === 'inhale') { hold(this.R.at); if (t >= F.inhale - WIND && this.clip.clip !== 'wind') this.play('wind'); liftFish(this.moved, clamp(t / 24)); if (t >= F.inhale) { this.say = null; this.sound(LANES[this.lane].sound); this.go('blow'); } }
    else if (this.st === 'blow') { hold(this.R.at); if (t >= SPAWN && !this.blown) { this.blown = true; const [bx, by] = bellAt(LANES[this.lane].aim, S); this.wave = { id: this.lane, st: 'fly', t: 0, x: this.x + bx, y: GROUND_Y + by, s: 0.2, v: speedOf(this.R, this.casts - 1) }; } if (t >= F.blow) { this.go('watch'); } }
    else if (this.st === 'watch') hold(this.R.at);
    else if (this.st === 'laugh') { hold(this.R.at); if (t >= F.laugh) this.go('idle'); }
    else if (this.st === 'angry') { hold(this.R.at); if (t >= F.angry) { this.talk(this.L.suck, 52); this.sound('hornSuck'); this.go('suck'); } }
    else if (this.st === 'suck') { hold(this.R.at); this.s = S * (1 + 0.14 * ease(clamp(t / F.suck))); g.shake = Math.max(g.shake, 2.4 * clamp(t / F.suck)); if (t >= F.suck) { this.say = null; this.sound('hornJam'); this.go('jam'); } }
    else if (this.st === 'jam') {
      hold(this.R.at); g.shake = Math.max(g.shake, 3.4); if (t >= F.jam) {
        const [bx, by] = bellAt(0.1, this.s); this.blast = { t: 0, x: this.x - 20, y: GROUND_Y + this.y - 46 }; g.shake = 13; this.sound('hornBoom'); this.train.caught++; g.particles.burst(cam + this.x - 20, GROUND_Y - 50, 22, 'goldfish', 8, '#FFD24A');
        this.horn = { x: cam + this.x + bx * 0.5, y: GROUND_Y + by, vx: SPEED.run - 1.6, vy: -9.4, rot: 0, st: 'fly', n: 0 }; this.to = this.land(); this.s = S; this.go('flung');
      }
    } else if (this.st === 'flung') {
      const k = clamp(t / F.flung); this.x = mix(this.x0, this.to, 1 - (1 - k) ** 1.6); this.y = mix(this.y0, 0, k) - Math.sin(k * Math.PI) * 142; this.rot = TAU * 2 * (1 - (1 - k) ** 1.5); if (t > 9 && !this.gave) this.give();
      if (k >= 1) { this.rot = 0; this.y = 0; this.wx = cam + this.x; g.particles.dust(this.wx, GROUND_Y - 2, 12); g.shake = Math.max(g.shake, 7); this.sound('ballBoing'); this.talk(this.L.shock, 46); this.sound('startle'); this.go('shock'); }
    } else if (this.st === 'shock') { this.x = this.wx - cam; if (t >= F.shock) { this.build(); this.talk(this.L.flee, 60); this.sound('mobScurry'); this.go('flee'); } }
    else if (this.st === 'bye') { hold(this.R.at); if (t >= F.bye) { this.calm = true; this.go('flee'); } }
    else if (this.st === 'flee') {
      const q = this.fort; wade(); if (Math.floor(t / 26) !== Math.floor((t - dt) / 26)) this.sound('mobScurry');
      if (!q) { this.x += Math.min(7, t * 0.2) * dt; if (this.x > VIEW.W + 90) return true; }
      else { const goal = Math.min(this.R.at, q.x - cam - 150), v = Math.min(8, t * 0.24) * dt; this.x += clamp(goal - this.x, -v, v); if (q.x - cam < this.R.at + 40) { this.sound('swish'); this.go('enter'); } }
    } else if (this.st === 'enter') {
      const k = clamp(t / F.enter); this.x = mix(this.x0, this.fort.x - cam, ease(k)); this.y = mix(this.y0, 0, k) - Math.sin(k * Math.PI) * 34; this.s = S * mix(1, 0.8, ease(k)); if (k >= 1) { this.y = 0; this.go('tell'); }
    } else if (this.st === 'tell') {
      const q = this.fort; this.x = q.x - cam; q.open = 1 - clamp((t - 4) / F.shut) ** 2; if (!q.shut && t > 4 + F.shut) { q.shut = true; g.shake = Math.max(g.shake, 6); this.sound('doorSlam'); for (const d of [-40, 40]) g.particles.dust(q.x + d, GROUND_Y - 2, 5); this.talk(this.L.tell[this.beaten ? 0 : this.proud ? 2 : 1], 84); this.sound('guardShout'); } if (this.say && this.x < 210) this.say.t = Math.max(this.say.t, this.say.dur - 8); if (this.x < -215) return true;
    } else { this.x += Math.min(8, 2 + t * 0.2) * dt; wade(); if (this.x > VIEW.W + 90 && !(this.fort && this.fort.x - cam > -215)) return true; }
    if (this.st !== 'blow') this.blown = false; return false;
  }
  /** แตรที่หลุดมือ: กระเด็น ตกเด้ง แล้วนอนอยู่บนพื้น · น้องวิ่งผ่าน = เหยียบดังแปร๊น */
  stepHorn(dt) {
    const h = this.horn, g = this.g; if (!h || h.st === 'gone') return; const cx = g.camera + this.train.cx;
    if (h.st === 'fly') { h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 0.42 * dt; h.rot += (h.n ? 0.12 : 0.3) * dt; if (h.y > GROUND_Y - 13 && h.vy > 0) { h.y = GROUND_Y - 13; this.sound('hornClank'); if (h.n++ > 1) { h.st = 'rest'; h.rot = 0.1; } else { h.vy *= -0.42; h.vx *= 0.4; } } }
    else if (h.st === 'rest') { h.rot += (0.1 - h.rot) * 0.2 * dt; if (Math.abs(h.x - cx) < 26 && g.player.onGround) { h.st = 'honk'; h.t = 0; this.sound('hornHonk'); g.particles.burst(h.x, h.y - 6, 7, 'goldfish', 4, '#FFD24A'); } }
    else if (h.st === 'honk') h.t += dt;
    if (h.x < g.camera - 60) h.st = 'gone';
  }

  // ── วาด ──
  get look() { const x = this.train.cx + 6 - this.x, y = this.train.midY - 20 - (GROUND_Y + this.y - 46), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 30); return [x / d * k, y / d * k]; }
  /** ท่าตอนนี้ + ค่าที่ท่านั้นใช้ */
  get act() {
    const { st, t } = this, F = this.R, aim = LANES[this.lane]?.aim || 0, on = (o) => ({ pose: 'act', walk: 1, aim, ...this.clip, ...o });
    if (st === 'halt') return { pose: 'halt', k: t / 9 }; if (st === 'hop') return { pose: 'halt', k: 1 }; if (st === 'flung') return { pose: 'flung', k: t / 10 }; if (st === 'shock') return { pose: 'startled', k: t / 12 }; if (this.homing) return on({ dir: -1 }); if (this.side === 'hurt') return { pose: 'flee' };
    if (st === 'post') return on({ walk: 0 }); if (st === 'inhale') return on({ swell: ease(clamp(t / F.inhale)), raise: 1 }); if (st === 'blow') return on({ swell: 1 - ease(clamp(t / 10)) }); if (st === 'laugh' || st === 'bye') return on({ ha: 1 });
    if (st === 'angry') return on({ rage: ease(clamp(t / 12)) }); if (st === 'suck') return on({ walk: 0.4, swell: ease(clamp(t / F.suck)), raise: 1, aim: 0.1, big: true }); if (st === 'jam') return on({ walk: 0, swell: 1, aim: 0.1, big: true, jam: clamp(t / 12) }); return on();
  }
  paint(c, x, y) {
    const q = this.flip, k = q ? q.t / FLIP : 1, old = k < 0.5, w = q ? Math.max(0.26, Math.abs(1 - 2 * k)) : 1; c.save(); if (q) { c.translate(x, y); c.scale(w, 1 + (1 - w) * 0.05); c.translate(-x, -y); }          // พลิกตัว: หุบแล้วกางเป็นท่าใหม่
    drawGuard(c, x, y, { t: this.f, s: this.s, rot: this.rot, look: this.look, mood: Math.round(this.box) + this.casts * 7, v: this.t, ...(old ? q.act : this.act) }); c.restore();
  }
  /** ชั้นหลังสุด (หลังสิ่งกีดขวางกับปลา): ป้อมยาม ป้อมประตู */
  drawBack(c) {
    const cam = this.g.camera, q = this.fort, inside = this.st === 'tell' || this.st === 'enter' && this.t > this.R.enter * 0.55; if (!this.R.arena) drawSentryBox(c, this.box - cam, GROUND_Y + 2);
    if (q) drawFort(c, q.x - cam, GROUND_Y + 2, { open: q.open, t: this.f, inside: inside ? (g) => this.paint(g, this.x - (q.x - cam), this.y - 2) : null });
  }
  /** ชั้นหลังตัวน้อง */
  draw(c) {
    const { st, t, f, wave: w, horn: h } = this, cam = this.g.camera, L = LANES[this.lane], y = GROUND_Y + this.y;
    if (st === 'inhale' || st === 'blow' && t < 14) { const [bx] = bellAt(L.aim, S), k = st === 'inhale' ? ease(clamp((t - 6) / 12)) : 1 - t / 14; drawLane(c, L, this.train.cx + 34, this.x + bx + 6, k, f); }
    if (h && h.st !== 'gone') { const q = h.st === 'honk' ? Math.sin(clamp(h.t / 12) * Math.PI) : 0; if (h.st !== 'fly') { c.fillStyle = 'rgba(60,20,60,.24)'; c.beginPath(); c.ellipse(h.x - cam, GROUND_Y + 2, 24, 4.4, 0, 0, TAU); c.fill(); } c.save(); c.translate(h.x - cam, h.y + 12); c.scale(1 + q * 0.24, 1 - q * 0.42); drawHorn(c, 0, -12, { s: S, rot: h.rot }); c.restore(); }
    if (st !== 'tell' && !(st === 'enter' && t > this.R.enter * 0.55)) {
      const up = clamp(1 + this.y / 150, 0.3, 1); if (!this.g.level.pits.some((p) => cam + this.x > p.x - 10 && cam + this.x < p.x + p.w + 10)) { c.fillStyle = `rgba(60,20,60,${0.26 * up})`; c.beginPath(); c.ellipse(this.x, GROUND_Y + 3, 34 * up * this.s, 6 * up, 0, 0, TAU); c.fill(); } this.paint(c, this.x, y);
      const [mx, my] = mouthAt(this.s); if (st === 'inhale' && t > 14) drawSuck(c, this.x + mx - 2, y + my, 84, 9, f, clamp((t - 14) / 10) * clamp((this.R.inhale - t) / 5)); if (st === 'suck') drawSuck(c, this.x + mx - 2, y + my, 190, 20, f, clamp(t / 10));
      if (st === 'jam') { const [bx, by] = bellAt(0.1, this.s); drawRecoil(c, this.x + bx, y + by, this.x - 30, t / this.R.jam, f); }
    }
    if (w) { if (w.st === 'burst') { const k = w.t / 16; drawWave(c, w.x - 8 * k, w.y, LANES[w.id], f, { s: 1 + k * 0.5, a: 1 - k }); } else drawWave(c, w.x, w.y, LANES[w.id], f, { s: w.s }); }
  }
  /** ชั้นหน้าตัวน้อง: ป้ายบอกท่าหลบ ป้ายนับ กล่องคำพูด */
  drawFront(c) {
    const { st, t, f, pop: p, say: s, blast: b, wave: w } = this, L = LANES[this.lane]; if (b) drawBlast(c, b.x, b.y, b.t);
    const live = w && w.st === 'fly' && !w.done; if (L && (st === 'inhale' && t > 8 || live)) { const k = st === 'inhale' ? back(clamp((t - 8) / 12)) : clamp((w.x - this.train.cx - 60) / 60); if (k > 0) drawHint(c, L, this.R.hint, { low: L.y - 34, mid: L.y - 30, high: L.y + L.h + 34 }[this.lane], k, f, true); }
    if (p) {          // หลบได้กี่ครั้งแล้ว
      const all = p.n >= this.R.need, k = clamp(p.t / 9) * clamp((60 - p.t) / 10), z = back(clamp(p.t / 12)); c.save(); c.globalAlpha *= k; c.translate(this.train.cx + 8, Math.max(128, this.train.midY - 92)); c.scale(z, z); jelly(c, all ? 148 : 124, 36, all ? 'gold' : 'plum'); label(c, all ? 'หลบครบแล้ว!' : 'หลบได้!', 18, all ? '#6B3208' : '#FFFFFF', all ? 'rgba(255,255,255,.6)' : 'rgba(60,20,80,.5)');
      for (let i = 0; i < this.R.need; i++) { const on = i < p.n, xx = (i - (this.R.need - 1) / 2) * 22, hop = i === p.n - 1 ? Math.sin(clamp((p.t - 6) / 14) * Math.PI) * 6 : 0; c.beginPath(); c.arc(xx, 31 - hop, 7.6, 0, TAU); c.fillStyle = on ? '#FFB92E' : 'rgba(255,255,255,.72)'; c.strokeStyle = '#8A3B00'; c.lineWidth = 2.2; c.fill(); c.stroke(); if (on) { c.beginPath(); c.arc(xx - 2, 29 - hop, 2.6, 0, TAU); c.fillStyle = '#FFF6CF'; c.fill(); } } c.restore();
    }
    if (s) { const out = st === 'tell', x = out ? this.x : this.x, ty = out ? GROUND_Y - 92 : GROUND_Y + this.y - 98 * this.s; drawSay(c, s, { x: x + (out ? 0 : -20), y: Math.max(66, ty - 44), tx: x, ty, tone: 'king', f }); }
  }
}
