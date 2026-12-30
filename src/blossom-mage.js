/**
 * เจ้าปลีกล้วยจอมเจ้าเล่ห์ — ลูกสมุนป่วนของด่าน 2 (ผู้ใช้ออกแบบ 30 ธ.ค. 2026)
 *   โผล่จากพุ่มไม้ (peek, leap) → วิ่งนำหน้า (run) → ร่ายเวทลงพื้น (cast) → วงแสงเตือน แล้วกับดักผุดขึ้นมา กระโดดหรือหมอบหลบตามชนิด
 *   หลบได้ติดกัน need ครั้ง = เวทย้อนกลับ เถาพันตัวมันเอง (tied) ดิ้น แล้วทิ้งปลาไว้ วิ่งหนีเข้าพุ่ม (flee, dive, hide)
 *   โดนกับดัก = เสียหัวใจตามปกติ มันหัวเราะ (laugh) แล้วเริ่มนับใหม่ · ร่ายครบ casts ครั้งยังไม่สำเร็จ = มันกลับเข้าป่าเอง ไม่เสียอะไรเพิ่ม
 * กับดัก = สิ่งกีดขวางจริงในสนาม (level.obstacles) การชน โล่ ปลาปักเป้า จึงใช้กติกาเดียวกับของในแมพ วางเฉพาะที่โล่ง (roomFor)
 * พิกัด: ตัวลูกสมุนกับลูกไฟ = จอ · กับดักกับพุ่มไม้ = สนาม · FishTrain เป็นคนเรียก step / draw
 */
import { GROUND_Y, SPEED, VIEW } from './config.js';
import { PROP_OBSTACLES } from './obstacles.js';
import { back, clamp, countRoom, drawSay, ease, endOf, gifts, liftFish, mix, near, plant, pull, roomFor, starsOf, touching } from './minion-kit.js';
import { wayAt } from './minion-path.js';
import { drawBlossom, drawOrb, orbAt } from './render/blossom-mage.js';
import { TRAPS } from './render/blossom-trap.js';
import { PROP_ART } from './render/props/index.js';
import { glowMote } from './render/entities.js';
import { jelly, label } from './render/mini-banner.js';

/** need = หลบติดกันกี่ครั้ง · casts = ร่ายมากสุดกี่ครั้ง · gift = ปลาที่ทำหล่น · ที่เหลือเป็นเฟรม (60 = 1 วินาที) */
export const MAGE = { need: 3, casts: 6, gift: 12, wind: 34, land: 13, warn: 28, grow: 13, gap: 40, laugh: 66, back: 38, wrap: 22, tied: 108, wait: 660 };
const AT = 786, DROP = 736, S = 1.02;          // ที่วิ่งนำหน้าบนจอ · จุดที่เวทลงพื้นบนจอ · ขนาดตัว
const TAU = Math.PI * 2;
const VIOLET = ['#A63DFF', '#EBCBFF'], LEAF = '#8ABA03';
const LINES = { peek: 'คิก ๆ ๆ มาแล้ว!', cast: ['ลองหลบดูสิ!', 'รับเวทของข้า!', 'คราวนี้ไม่รอดแน่!'], laugh: ['โดนเข้าแล้ว ฮิฮิ!', 'ติดกับจนได้!', 'หลงกลข้าแล้ว!'], miss: ['หืม หลบได้เหรอ!', 'ฮึ่ม! อีกทีเดียว!'], block: 'ฮึ่ม! มีปลาช่วยด้วยเหรอ!', back: 'เอ๊ะ! เวทย้อนมา!', tied: 'ว้าย! ปล่อยข้านะ!', flee: 'หนีก่อนล่ะ!', bye: 'วันนี้พอแค่นี้ แบร่!' };

/** จากจุด from ถึงปลายทาง end ร่ายเวทได้ราวกี่ครั้ง (หน้าออกแบบด่านใช้บอกว่าเว้นที่โล่งพอไหม) */
export const castRoom = (scene, from, end, stars = []) => countRoom(scene, from, end, stars, { first: 1840, next: 1010, wait: MAGE.wait * SPEED.run, max: MAGE.casts });

export class BlossomMage {
  constructor(train) {
    this.train = train; this.g = train.g; this.f = 0; this.st = 'peek'; this.t = 0; this.x = 0; this.hop = 0; this.duck = 0; this.idle = 0;
    this.win = 0; this.casts = 0; this.trap = null; this.back = null; this.say = null; this.pop = null; this.last = null; this.caught = false; this.bits = [];
    this.bush = this.newBush(this.g.camera + VIEW.W + 90);
  }
  get cx() { return this.train.cx; }
  newBush(from) { const L = this.g.level; for (let x = from; x < from + 700; x += 20) if (!L.obstacles.some((o) => near(o, x - 90, x + 90)) && !L.pits.some((o) => near(o, x - 60, x + 60))) return { x, shake: 0, rise: 0 }; return { x: from, shake: 0, rise: 0 }; }
  go(st) { this.st = st; this.t = 0; this.x0 = this.x; this.h0 = this.hop; }
  talk(text, dur = 70) { this.say = { text, t: 0, dur }; }
  sound(n) { this.train.sound(n); }
  leaves(x, y, n = 12) { for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 1.6 + Math.random() * 3; this.bits.push({ x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, r: 3 + Math.random() * 3, a: Math.random() * TAU, t: 0 }); } }

  /** หน้าของน้อง: เคืองตอนมันเยาะ ยิ้มตอนมันโดนพันเอง */
  get face() { return this.st === 'laugh' || this.st === 'bye' ? 'cross' : this.st === 'tied' || this.st === 'flee' && this.caught ? 'glad' : null; }
  /** พักทันที (เข้ามินิเกม/เส้นชัย): เก็บกับดัก แล้วตัวมันวิ่งออกจากจอ */
  rest() {
    const q = this.trap; if (q) { if (q.o) pull(this.g.level, q.o); this.trap = null; } this.back = null; this.say = null; this.pop = null;
    if (this.st === 'peek') this.st = 'hide'; else if (!['hide', 'gone'].includes(this.st)) { if (this.caught && !this.gave) this.give(); this.go('gone'); }
  }

  // ── กับดัก ──
  pickKind() {          // ในสามครั้งมีหมอบอย่างน้อยหนึ่ง และไม่ซ้ำแบบเดิมติดกัน
    const low = this.last === 'slide' ? false : this.sinceLow >= 1 || Math.random() < 0.45; this.sinceLow = low ? 0 : (this.sinceLow || 0) + 1;
    const list = (low ? TRAPS.slide : TRAPS.jump).filter((id) => id !== this.lastId); this.last = low ? 'slide' : 'jump'; return (this.lastId = list[Math.floor(Math.random() * list.length)]);
  }
  cast() {
    const id = this.pickKind(), w = PROP_OBSTACLES[id].w, x = this.g.camera + (MAGE.wind + MAGE.land) * SPEED.run + DROP - w / 2;
    this.next = { id, x, w, low: this.last === 'slide' }; this.casts++; this.talk(LINES.cast[(this.casts - 1) % 3], 58); this.sound('mobCharge'); this.go('cast');
  }
  stepTrap(dt) {
    const q = this.trap; if (!q) return; const g = this.g, cam = g.camera, mid = q.x + q.w / 2; q.t += dt;
    if (q.st === 'fly') { const k = clamp(q.t / MAGE.land); q.sx = mix(q.x0, mid - cam, k); q.sy = mix(q.y0, GROUND_Y - 6, k * k) - Math.sin(k * Math.PI) * 26; if (k >= 1) { q.st = 'warn'; q.t = 0; this.sound('bananaStumpRumble'); g.particles.burst(mid, GROUND_Y - 6, 14, 'goldfish', 5, VIOLET[1]); } }
    else if (q.st === 'warn') { if (q.t >= MAGE.warn) { q.st = 'grow'; q.t = 0; Object.assign(q, plant(g.level, q.x, q.id, q.low)); this.sound('bananaStumpPop'); g.shake = Math.max(g.shake, 3); g.particles.burst(mid, GROUND_Y - 4, 10, 'crumb', 5); } }
    else if (q.st === 'grow' || q.st === 'live') {
      const k = clamp(q.t / MAGE.grow); if (q.st === 'grow') { q.o.rise = [mix(0.5, 1, back(k)), back(k)]; liftFish(q.fish, k); if (k >= 1) { q.st = 'live'; q.o.rise = null; } }
      const bx = g.player.box.x + cam, o = q.o;
      if (!q.hit && (o.smashed || touching(g, o))) { q.hit = true; if (o.smashed) this.talk(LINES.block, 66); else { this.win = 0; this.mock = true; } }          // ปลาปักเป้ารับแทน = ไม่นับ แต่ที่หลบไว้แล้วไม่หาย
      if (o.smashed) this.trap = null;
      else if (o.x + o.w < bx - 6) { q.st = 'fade'; q.t = 0; if (!q.hit) this.dodged(q); }
    } else if (q.st === 'fade') { const k = clamp(q.t / 22); q.o.rise = [1 - k * 0.5, 1 - ease(k)]; if (k >= 1) { pull(g.level, q.o); this.trap = null; } }
  }
  dodged(q) {
    this.win++; this.pop = { t: 0, n: this.win }; this.g.particles.burst(q.x + q.w / 2, q.o.y + q.o.h / 2, 12, 'goldfish', 5, VIOLET[1]);
    if (this.win < MAGE.need) { this.sound('sweetBell'); this.talk(LINES.miss[this.win - 1] ?? LINES.miss[0], 66); return; }
    this.sound('missionDone'); this.back = { t: 0, x0: q.x + q.w / 2 - this.g.camera, y0: GROUND_Y - 50 }; this.say = null;
  }
  give() { this.gave = true; gifts(this.train, this.x + this.g.camera, GROUND_Y - this.hop - 50, MAGE.gift); }

  // ── จังหวะของตัวมัน ── คืน true = จบแล้ว
  step(dt) {
    const g = this.g, cam = g.camera, B = this.bush; this.f += dt; this.t += dt; if (this.say && (this.say.t += dt) > this.say.dur) this.say = null; if (this.pop && (this.pop.t += dt) > 58) this.pop = null;
    this.bits = this.bits.filter((q) => { q.t += dt; q.x += (q.vx - 1.6) * dt; q.y += q.vy * dt; q.vy += 0.16 * dt; q.a += 0.12 * dt; return q.t < 46; });
    if (B) { B.shake = Math.max(0, B.shake - dt / 26); if (B.x - cam < -110) { this.bush = null; if (this.st === 'hide') return true; } }
    this.stepTrap(dt); let up = 0; const sx = B ? B.x - cam : 0, t = this.t;
    if (this.st === 'peek') {          // โผล่ขึ้นมาหลังพุ่ม มองน้อง แล้วกระโดดออกมาเมื่อน้องวิ่งเข้าใกล้
      this.x = sx; const was = B.rise; B.rise = clamp((VIEW.W + 20 - sx) / 130); if (!was && B.rise) { B.shake = 1; this.sound('bananaRustle'); }
      if (!this.said && sx < VIEW.W - 170) { this.said = true; this.talk(LINES.peek, 62); this.sound('sweetPeek'); }
      if (sx < 560) { B.shake = 1.4; this.leaves(sx, GROUND_Y - 34, 16); this.sound('bananaRustle'); if (this.say) this.say.dur = Math.min(this.say.dur, this.say.t + 8); this.go('leap'); }
    } else if (this.st === 'leap') { const k = clamp(t / 36); this.x = mix(this.x0, AT, ease(k)); up = Math.sin(k * Math.PI) * 88 + (1 - k) * 12; if (k >= 1) this.go('run'); }
    else if (this.st === 'run') {
      this.x += (AT + Math.sin(this.f * 0.045) * 12 - this.x) * 0.1 * dt; this.idle += dt;
      if (this.back) { if ((this.back.t += dt) >= MAGE.back) { this.back = null; this.caught = true; this.train.caught++; this.sound('snowGather'); g.shake = 5; g.particles.burst(this.x + cam, this.mid, 20, 'goldfish', 6, VIOLET[1]); this.go('tied'); } else if (this.back.t > MAGE.back * 0.45 && !this.back.saw) { this.back.saw = true; this.talk(LINES.back, 40); } }
      else if (this.mock && t > 6) { this.mock = false; this.talk(LINES.laugh[(this.casts - 1) % 3], 62); this.sound('nobleGiggle'); this.go('laugh'); }
      else if (!this.trap && t > MAGE.gap) {
        const x = cam + (MAGE.wind + MAGE.land) * SPEED.run + DROP;
        if (this.casts >= MAGE.casts || this.idle > MAGE.wait || x > endOf(g)) { this.talk(LINES.bye, 74); this.sound('nobleGiggle'); this.go('bye'); }
        else if (roomFor(g.level, x - 38, 76, starsOf(g))) { this.idle = 0; this.cast(); }
      }
    } else if (this.st === 'cast') {
      const all = MAGE.wind + MAGE.land + 16; this.x += (AT - this.x) * 0.1 * dt; up = Math.sin(clamp(t / all) * Math.PI) ** 0.6 * 30;
      if (t >= MAGE.wind && this.next) { const [ox, oy] = orbAt(0.5, S); this.trap = { ...this.next, st: 'fly', t: 0, x0: this.x + ox, y0: GROUND_Y - this.hop + oy, sx: this.x + ox, sy: GROUND_Y - this.hop + oy }; this.next = null; this.sound('swish'); }
      if (t >= all) this.go('run');
    } else if (this.st === 'laugh' || this.st === 'bye') { this.x += (AT - this.x) * 0.1 * dt; up = Math.abs(Math.sin(t * 0.19)) * 15; if (t >= MAGE.laugh) { if (this.st === 'bye') this.flee(); else this.go('run'); } }
    else if (this.st === 'tied') {          // เถารัด กระโดดดิ้นถอยลงมาหาน้อง
      const k = clamp(t / MAGE.wrap); this.x -= 1.7 * k * dt; up = Math.max(this.h0 * (1 - k), k * Math.abs(Math.sin((t - MAGE.wrap) * 0.17)) * 13); if (!this.cried && k >= 1) { this.cried = true; this.talk(LINES.tied, 70); this.sound('startle'); }
      if (t >= MAGE.tied) { this.leaves(this.x, this.mid, 14); this.sound('bubblePop'); this.give(); this.talk(LINES.flee, 50); this.flee(); }
    } else if (this.st === 'flee') { this.x += Math.min(4.2, 1 + t * 0.12) * dt; if (this.x > sx - 46) this.go('dive'); }          // พุ่มใหม่วิ่งเข้าจอมาเจอกันพอดี
    else if (this.st === 'dive') { const k = clamp(t / 20); this.x = mix(this.x0, sx, k); up = Math.sin(k * Math.PI) * 64; if (k >= 0.82 && !this.dived) { this.dived = true; B.shake = 1.5; this.leaves(sx, GROUND_Y - 34, 16); this.sound('bananaRustle'); this.sound('sweetHide'); } if (k >= 1) this.go('hide'); }
    else if (this.st === 'gone') { this.x += (4 + t * 0.12) * dt; if (this.x > VIEW.W + 120) return true; }
    else if (this.st === 'hide' && B) B.rise = Math.max(0, B.rise - 0.08 * dt);
    if (!B && this.st === 'hide') return true;
    const way = ['peek', 'hide', 'dive', 'tied'].includes(this.st) ? { up: 0, duck: 0 } : wayAt(g.level, this.x + cam); this.hop = Math.max(up, way.up); this.duck = this.st === 'cast' ? 0 : way.duck;
    return false;
  }
  flee() { this.bush = this.newBush(this.g.camera + VIEW.W + 100); this.go('flee'); }
  get mid() { return GROUND_Y - this.hop - 42; }

  // ── วาด ──
  get look() { const x = this.cx + 8 - this.x, y = this.train.midY - 26 - (this.mid + 4), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 30); return [x / d * k, y / d * k]; }
  /** วงแสงเตือนบนพื้น + เงาจาง ๆ ของกับดัก + ลูกศรบอกว่าต้องกระโดดหรือหมอบ */
  drawRing(c, q) {
    const x = q.x + q.w / 2 - this.g.camera, on = q.st === 'warn' ? clamp(q.t / 7) : q.st === 'grow' ? 1 : q.st === 'live' ? 1 - clamp((q.t - MAGE.grow) / 20) : 0; if (on <= 0) return;
    const f = this.f, w = q.w / 2 + 26, beat = 1 + Math.sin(f * 0.45) * 0.05, y = GROUND_Y + 3; c.save(); c.globalAlpha *= on;
    const beam = c.createLinearGradient(0, y, 0, y - 96); beam.addColorStop(0, 'rgba(176,80,255,.5)'); beam.addColorStop(1, 'rgba(200,130,255,0)'); c.fillStyle = beam; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w * 0.86, y - 96); c.lineTo(x + w * 0.86, y - 96); c.lineTo(x + w, y); c.ellipse(x, y, w, 10, 0, 0, Math.PI); c.fill();
    c.fillStyle = 'rgba(214,160,255,.62)'; c.beginPath(); c.ellipse(x, y, w * beat, 10.5 * beat, 0, 0, TAU); c.fill();
    for (const [k, lw, col, dash, sp] of [[1, 4.2, '#7A22C9', null, 0], [1, 2, '#F3DDFF', null, 0], [0.7, 2.2, '#8E35DE', [9, 7], 0.9]]) { c.strokeStyle = col; c.lineWidth = lw; c.setLineDash(dash || []); c.lineDashOffset = -f * sp; c.beginPath(); c.ellipse(x, y, w * beat * k, 10.5 * beat * k, 0, 0, TAU); c.stroke(); }
    c.setLineDash([]); for (let i = 0; i < 6; i++) { const k = (f * 0.02 + i * 0.37) % 1; glowMote(c, x + Math.sin(i * 2.4) * w * 0.8, y - k * 80, 7 * (1 - k * 0.5), 'mage', VIOLET, Math.sin(k * Math.PI)); }
    c.restore(); if (q.st !== 'warn') return;
    const d = PROP_OBSTACLES[q.id]; c.save(); c.globalAlpha *= on * (0.26 + Math.sin(f * 0.3) * 0.06); PROP_ART[q.id](c, x - q.w / 2, q.low ? d.top : GROUND_Y - d.h, d.w, d.h); c.restore();
    const s = q.low ? 1 : -1, by = q.low ? 246 : 232, dy = s * Math.abs(Math.sin(f * 0.2)) * 9; c.save(); c.globalAlpha *= on; c.lineCap = c.lineJoin = 'round';
    for (const j of [0, 1]) for (const [col, lw] of [['#5B1696', 13], ['#FFFFFF', 7]]) { c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = on * (j ? 1 : 0.62); const yy = by + dy + (j - 0.5) * 20 * s; c.beginPath(); c.moveTo(x - 17, yy - s * 6); c.lineTo(x, yy + s * 7); c.lineTo(x + 17, yy - s * 6); c.stroke(); }
    c.restore();
  }
  drawBits(c) { for (const q of this.bits) { c.save(); c.globalAlpha *= 1 - clamp((q.t - 28) / 18); c.translate(q.x, q.y); c.rotate(q.a); c.beginPath(); c.moveTo(-q.r * 1.5, 0); c.quadraticCurveTo(0, -q.r * 1.1, q.r * 1.5, 0); c.quadraticCurveTo(0, q.r * 1.1, -q.r * 1.5, 0); c.fillStyle = LEAF; c.strokeStyle = '#3E4F0A'; c.lineWidth = 1.2; c.fill(); c.stroke(); c.restore(); } }
  /** ชั้นหลังตัวน้อง */
  draw(c) {
    const q = this.trap, B = this.bush, cam = this.g.camera, f = this.f, st = this.st; if (q && q.st !== 'fly') this.drawRing(c, q);
    const bush = () => { if (B && B.x - cam < VIEW.W + 100) drawBlossom(c, B.x - cam, GROUND_Y + 2, { pose: 'bush', s: S, t: f, rustle: Math.min(1.4, B.shake) }); };
    if (st === 'peek' || st === 'hide' && !this.dived) { if (B && B.x - cam < VIEW.W + 100) drawBlossom(c, B.x - cam, GROUND_Y + 2, { pose: 'peek', s: S, t: f, rise: B.rise, rustle: Math.min(1.2, B.shake), look: this.look }); this.drawBits(c); return; }
    if (st !== 'hide') {
      const k = clamp(this.hop / 110), y = GROUND_Y - this.hop, wrap = st === 'tied' ? clamp(this.t / MAGE.wrap) : 0;
      c.fillStyle = `rgba(58,29,11,${0.2 * (1 - k * 0.6)})`; c.beginPath(); c.ellipse(this.x, GROUND_Y + 1, 27 * (1 - k * 0.4), 3, 0, 0, TAU); c.fill();
      const pose = st === 'cast' ? 'cast' : st === 'laugh' || st === 'bye' ? 'laugh' : st === 'tied' ? 'tied' : this.caught && ['flee', 'dive', 'gone'].includes(st) || this.back?.saw ? 'panic' : 'run', air = pose === 'run' && this.hop > 14;
      c.save(); c.translate(this.x, y); c.scale(1, 1 - this.duck * 0.4); drawBlossom(c, 0, 0, { pose, s: S, t: f, look: this.look, rot: st === 'dive' ? this.t / 20 * 0.7 : air ? 0.1 : 0, wind: this.t / MAGE.wind, fling: this.t > MAGE.wind ? (this.t - MAGE.wind) / 18 : 0, wrap }); c.restore();
    }
    bush(); this.drawBits(c);
  }
  /** ชั้นหน้าตัวน้อง: ลูกไฟ เวทที่ย้อนกลับ ป้ายนับ กล่องคำพูด */
  drawFront(c) {
    const q = this.trap, f = this.f, r = this.back, p = this.pop, s = this.say;
    if (q?.st === 'fly') drawOrb(c, q.sx, q.sy, f, S);
    if (r) { const path = (t) => { const k = ease(clamp(t / MAGE.back)); return [mix(r.x0, this.x, k), mix(r.y0, this.mid, k) - Math.sin(k * Math.PI) * 128]; }; for (let i = 7; i >= 1; i--) { const [x, y] = path(r.t - i * 1.7); glowMote(c, x, y, 17 - i * 1.5, 'mage', VIOLET, 0.95 - i * 0.11); } drawOrb(c, ...path(r.t), f, S * 1.15); }
    if (p) {          // หลบได้กี่ครั้งแล้ว: ป้าย + ดวงเวทที่ติดทีละดวง
      const k = clamp(p.t / 9) * clamp((58 - p.t) / 10), z = back(clamp(p.t / 12)), x = this.cx + 8, y = Math.max(128, this.train.midY - 92); c.save(); c.globalAlpha *= k; c.translate(x, y); c.scale(z, z);
      jelly(c, p.n >= MAGE.need ? 148 : 124, 36, p.n >= MAGE.need ? 'gold' : 'plum'); label(c, p.n >= MAGE.need ? 'หลบครบแล้ว!' : 'หลบได้!', 18, p.n >= MAGE.need ? '#6B3208' : '#FFFFFF', p.n >= MAGE.need ? 'rgba(255,255,255,.6)' : 'rgba(60,20,80,.5)');
      for (let i = 0; i < MAGE.need; i++) { const on = i < p.n, xx = (i - (MAGE.need - 1) / 2) * 22, hop = i === p.n - 1 ? Math.sin(clamp((p.t - 6) / 14) * Math.PI) * 6 : 0; c.beginPath(); c.arc(xx, 31 - hop, 7.6, 0, TAU); c.fillStyle = on ? '#A63DFF' : 'rgba(255,255,255,.72)'; c.strokeStyle = '#6A22A8'; c.lineWidth = 2.2; c.fill(); c.stroke(); if (on) { c.beginPath(); c.arc(xx - 2, 29 - hop, 2.6, 0, TAU); c.fillStyle = '#F4DEFF'; c.fill(); } }
      c.restore();
    }
    if (s && this.st !== 'hide') { const ty = GROUND_Y - Math.min(this.hop, 40) - 92; drawSay(c, s, { x: this.x, y: ty - 46, tx: this.x, ty, tone: 'king', f }); }
  }
}
