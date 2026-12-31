/**
 * มินิเกม "แพกล้วยหนีแก่ง" — ด่าน 3 ของผจญภัยรายสัปดาห์ (ผู้ใช้ออกแบบ 28 ธ.ค. 2026)
 *
 *   น้องวิ่งอยู่ ดาวร่วงจากฟ้าลงแม่น้ำ โดนน้ำพัดไป → น้องชะลอ เห็นแพ กระโดดขึ้นแพ
 *   → แพล่องตามกระแสเอง ดาวลอยนำหน้า · สามด่าน: ท่อนไม้ (กระโดด) กิ่งไม้ (หมอบ) สายน้ำพุ่ง (กระโดดตอนน้ำหยุด)
 *   → ผ่าน = แพเข้าใกล้ดาว · พลาด = แพโคลง น้ำกระเซ็น ช้าลงครู่หนึ่ง ดาวห่างออกไป (ไม่เสียหัวใจ)
 *   → ผ่าน 2 ใน 3 ขึ้นไป: ได้ดาว · ไม่ถึง: ดาวลอยหายไป → น้ำสงบ แพเทียบฝั่ง น้องกระโดดขึ้นวิ่งต่อ
 *
 * ทุกตำแหน่งคิดจาก w = ฉากเลื่อนไปกี่ px ตั้งแต่เริ่ม (s = w − RAFT_RUNIN = ระยะที่แพล่องไป) จึงเล่นซ้ำได้ภาพเดิม
 * cam = ส่วนที่กล้องของด่านเดินจริง · shift = ส่วนที่เลื่อนเฉพาะฉาก (ระยะของด่านหยุดรอระหว่างอยู่บนแพ)
 * body = ตัวน้องจากหน้าที่เรียก { y, onGround, sliding, jump(), slide(on), step(speed, dt) } — หน้าแล็บกับเกมใช้ Player ตัวจริงทั้งคู่
 */
import { BODY, GROUND_Y, HAZARD, PLAYER_X, SPEED, VIEW } from './config.js';
import { spoutAt } from './level.js';
import { CROUCH_BOTTOM } from './obstacles.js';
import { RAFT_HOP, RAFT_LINES, RAFT_MAP as M, RAFT_RUNIN, RAFT_SHIFT, RAFT_SPEED, RAFT_T as T, raftLineLife } from './raft-setup.js';
import { drawHopeStar, drawHopeStarBurst, drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { jelly, label } from './render/mini-banner.js';
import { drawPassing, drawRaft, drawRiverDeep, drawWideRiver, RAFT_LINE, wake } from './render/raft-river.js';
import { drawGeyser } from './render/river-toon.js';
import { drawPiece } from './render/river-art.js';
import { RIVER_PROPS } from './render/banana-obstacles.js';

const TAU = Math.PI * 2, W = VIEW.W, G = GROUND_Y, RUN = SPEED.run, CAT_X = PLAYER_X + BODY.standW / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** ด่านทั้งสาม: at = ระยะที่น้องเจอพอดี · w, top, bot = กล่องชน (น้องยืนบนแพที่ GROUND_Y) */
export const RAFT_TESTS = [
  { id: 'log', at: M.log, w: 50, top: G - 22, bot: G + 20 },
  { id: 'branch', at: M.branch, w: 96, top: G - 124, bot: CROUCH_BOTTOM },
  { id: 'spout', at: M.spout, w: 42, top: G - 22, bot: G + 20 },
];
const CYCLE = 760, SPOUT_K = 1.6, SPOUT_Y = G + 28;   // สายน้ำหนึ่งรอบยาวกี่ px ของแพ · ขยายจากชิ้นในด่าน
export const RAFT_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' } };
const STAR_R = 17, END_FLOW = 5.2;

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class RaftRun {
  /** o: { body, seed, rate, flow, sound(name), onStar(), onEnd(ok) } */
  constructor(o = {}) {
    this.o = { ...RAFT_SPEED, ...o }; this.body = o.body; this.fx = rng((o.seed ?? 7) * 31 + 5);
    this.f = 0; this.t = 0; this.ph = 'intro'; this.pf = 0; this.w = 0; this.v = RUN;
    this.star = { mode: 'none', x: 0, gap: 0 };          // none → fall → float → leap → won → got (หรือ gone ลอยหายไป)
    this.raft = { s: 0, bob: 0, vy: 0, rot: 0, vr: 0, on: false };
    this.next = 0; this.marks = []; this.bump = 0; this.rush = 0.25; this.ok = null;
    this.drops = []; this.talks = [];
    this.cat = { speedK: 1, stand: false, mood: '', scared: 0, hop: 0, raft: false };
  }
  get s() { return this.w - RAFT_RUNIN; }
  /** กล้องของด่านเดินไปเท่าไหร่ · ฉากเลื่อนเพิ่มเองเท่าไหร่ */
  get cam() { return Math.min(this.w, RAFT_RUNIN) + Math.max(0, this.w - RAFT_RUNIN - RAFT_SHIFT); }
  get shift() { return clamp(this.w - RAFT_RUNIN, 0, RAFT_SHIFT); }
  get wins() { return this.marks.filter(Boolean).length; }
  /** ระยะ → x บนจอ */
  x(at) { return CAT_X + at - this.s; }
  say(name, ...a) { this.o.sound?.(name, ...a); }
  talk(key) { this.talks = [{ key, t: 0, life: raftLineLife(key) }]; }
  go(ph) { this.ph = ph; this.pf = 0; }

  // ── ปุ่มของเกม ──
  jump() {
    if (this.ph !== 'play') return false;
    const kind = this.body.jump(); if (!kind || kind === 'held') return false;
    if (kind === 'single') { this.raft.vy += 1.5; this.splash(this.s - 60, 5, 0.5); } this.say(kind === 'single' ? 'jump' : 'double'); return true;
  }
  slide(on) { this.body.slide(on && this.ph === 'play'); if (on && this.ph === 'play' && !this.ducked) { this.ducked = true; this.say('swish'); } if (!on) this.ducked = false; }

  // ── เดินเวลา ──
  step(dt = 1) { for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left)); }
  tick(raw) {
    const slow = this.ph === 'intro' && !this.hopped ? 1 - (1 - this.o.rate) * ease(clamp((this.f - 20) / 40)) : 1;
    const dt = raw * slow * (this.freeze > 0 ? 0.12 : 1); if (this.freeze > 0) this.freeze -= raw;
    const was = this.f, f = (this.f += dt), at = (n) => was < n && f >= n, w0 = this.w;
    this.t += raw; this.pf += dt;
    if (this.ph === 'intro') this.intro(f, at, dt); else if (this.ph === 'play') this.play(dt); else if (this.ph === 'end') this.end(dt); else this.v = RUN;
    this.w += this.v * dt;
    const air = !this.body.onGround; this.body.step(this.cat.raft && !air ? 0 : this.v, raw * (this.freeze > 0 ? 0.12 : 1));
    if (air && this.body.onGround && this.ph !== 'done') this.landed();
    if (this.ph === 'play') this.meet();
    // แพ: ลอยขึ้นลงด้วยสปริงนุ่ม ๆ + คลื่น
    const R = this.raft; R.vy += (-R.bob * 0.05 - R.vy * 0.1) * dt; R.bob += R.vy * dt; R.vr += (-R.rot * 0.045 - R.vr * 0.075) * dt; R.rot += R.vr * dt;
    if (R.on) R.s = this.s; if (R.fix) R.fix *= 0.9 ** dt;
    this.bump = Math.max(0, this.bump - dt / 58);
    const c = this.cat; c.speedK = (this.w - w0) / (RUN * raw); c.stand = c.raft && this.body.onGround && !this.body.sliding; c.scared = Math.max(0, c.scared - dt / 34);
    if (c.moodFor > 0 && (c.moodFor -= dt) <= 0) c.mood = '';
    for (const q of this.drops) { q.t += dt; q.vy += 0.34 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } this.drops = this.drops.filter((q) => q.t < q.life && q.y < G + 60);
    for (const q of this.talks) q.t += dt; this.talks = this.talks.filter((q) => q.t < q.life);
  }
  mood(m, n = 50) { this.cat.mood = m; this.cat.moodFor = n; }
  /** น้ำกระเซ็นที่ระยะ at */
  splash(at, n, power = 1, y = G + RAFT_LINE) { for (let i = 0; i < n; i++) { const r = this.fx; this.drops.push({ x: at + (r() - 0.5) * 60 * power, y, vx: (r() - 0.5) * 5 * power, vy: -(2 + r() * 5) * power, r: 2 + r() * 3.4, t: 0, life: 46 }); } }

  intro(f, at, dt) {
    const [a, b] = T.slow, st = this.star;
    if (!this.hopped) this.v = RUN + (T.walk - RUN) * ease(clamp((f - a) / (b - a)));
    if (at(T.star)) { this.star = { mode: 'fall', at: this.fallAt(), t: 0 }; this.say('hopeStarDrop'); this.mood('happy', 80); }
    if (st.mode === 'fall') st.t = clamp((f - T.star) / (T.splash - T.star));
    if (at(T.splash)) { this.star = { mode: 'float', gap: this.star.at - this.s, dip: 1 }; this.splash(this.star.gap + this.s, 16, 1.2); this.say('splash'); this.mood('hurt', 46); this.cat.scared = 1; }
    if (at(T.splash + 14)) this.talk('star');
    if (at(T.raft + 12)) { this.mood('happy', 60); this.talk('raft'); }
    this.float(dt, 480);
    // ถึงริมฝั่ง: กระโดดขึ้นแพเอง
    if (!this.hopped && this.s >= -RAFT_HOP) { this.hopped = true; this.v = T.walk; this.body.jump(); this.say('jump'); }
  }
  /** จุดที่ดาวลงน้ำ (ระยะ): ให้ลงตรง x 870 บนจอ (เลยแพไปในน้ำ)พอดีในเฟรมที่น้ำกระเซ็น */
  fallAt() { let w = this.w; for (let f = this.f; f < T.splash; f++) w += RUN + (T.walk - RUN) * ease(clamp((f - T.slow[0]) / (T.slow[1] - T.slow[0]))); return w - RAFT_RUNIN + 650; }
  /** ดาวลอยนำหน้า: gap = ห่างจากน้องกี่ px ค่อย ๆ ไหลไปหาค่าที่ควรเป็น */
  float(dt, want, k = 0.018) { const st = this.star; if (st.mode !== 'float') return; const d = (want - st.gap) * k; st.gap += clamp(d, -2.4, 3.4) * dt; if (st.dip > 0) st.dip = Math.max(0, st.dip - dt / 40); }
  landed() {
    this.say('land');
    if (this.ph === 'intro') { const R = this.raft; R.on = true; R.fix = -this.s; this.cat.raft = true; R.vy = 2.6; R.vr = 0.012; this.splash(this.s - 70, 9, 0.9); this.splash(this.s + 70, 9, 0.9); this.say('splash'); this.v = 3; this.go('play'); }
    else if (this.cat.raft) { this.raft.vy += 1.6; this.splash(this.s + 80, 4, 0.5); }
  }
  get gap() { return clamp(400 - 85 * this.wins + 95 * (this.marks.length - this.wins), 150, 610); }

  play(dt) {
    const k = this.marks.length, want = this.o.flow * (1 - 0.52 * ease(this.bump)); this.v += (want - this.v) * (1 - 0.95 ** dt);
    this.rush += (0.45 + 0.28 * k - this.rush) * 0.02 * dt; this.float(dt, this.gap);
    const q = RAFT_TESTS[this.next]; if (q && this.warned !== q.id && this.x(q.at) < 770) { this.warned = q.id; this.talk(q.id); this.say('huh'); }
    // คลื่นโยกแพเบา ๆ ตามกระแส
    const R = this.raft; R.vy += 0.05 * Math.sin(this.t * 0.07) * dt; R.vr += (0.00055 + 0.0007 * this.rush) * Math.sin(this.t * 0.083) * dt;
    if (this.s >= M.end) { this.ok = this.wins >= 2; this.body.slide(false); this.go('end'); }
  }
  spout() { return spoutAt({}, (this.s - M.spout) / CYCLE); }
  /** น้องผ่านสิ่งกีดขวางทีละชิ้น ชนได้ครั้งเดียวต่อชิ้น */
  meet() {
    const q = RAFT_TESTS[this.next]; if (!q) return;
    const x = this.x(q.at), b = this.body, half = (b.sliding ? BODY.slideW : BODY.standW) / 2, tall = b.sliding ? BODY.slideH : BODY.standH;
    const top = q.id === 'spout' ? q.top - (HAZARD.geyser.col - 22) * this.spout().k : q.top;
    if (Math.abs(x - CAT_X) < q.w / 2 + half && b.y > top && b.y - tall < q.bot) return this.pass(false, q);
    if (x < CAT_X - q.w / 2 - half) this.pass(true, q);
  }
  pass(ok, q) {
    this.marks.push(ok); this.next++; const R = this.raft;
    if (ok) { this.mood('happy', 56); this.spark = { f0: this.t }; this.say('jingle'); return; }
    this.bump = 1; this.mood('hurt', 62); this.cat.scared = 1; this.shook = 1; R.vr += 0.034; R.vy += 2.4;
    this.splash(this.s + 40, 18, 1.25); this.splash(this.s - 60, 10, 1); this.say('splash'); this.say('startle'); if (q.id !== 'spout') this.say('thump');
  }

  end(dt) {
    const f = this.pf, at = (n) => f - dt < n && f >= n, st = this.star, dock = M.dock - this.s;
    // กระแสค่อย ๆ สงบ แล้วแพเทียบฝั่ง
    const want = dock < 420 ? T.walk : END_FLOW; if (!this.off) this.v += (want - this.v) * (1 - 0.95 ** dt); this.rush += (0.12 - this.rush) * 0.02 * dt;
    if (this.ok) {
      if (f < 56) this.float(dt, 124, 0.09);
      if (st.mode === 'float' && f >= 56 && this.body.onGround) { this.star = { mode: 'leap', t: 0, gap: st.gap }; this.splash(this.s + st.gap, 12, 1); this.say('splash'); }
      else if (st.mode === 'leap') {
        const was = st.t; st.t += dt; if (was < 6 && st.t >= 6) { this.body.jump(); this.say('jump'); this.mood('happy', 200); }
        if (st.t >= 20) { this.star = { mode: 'won', t: 0, from: this.leapAt(st) }; this.freeze = 5; this.flash = { at: this.s + this.star.from[0] - CAT_X, y: this.star.from[1], f0: this.t }; this.say('hopeStar', 1); }
      } else if (st.mode === 'won') {
        const was = st.t, on = (n) => was < n && st.t >= n; st.t += dt;
        if (on(30)) { this.o.onStar?.(); this.popAt = this.t; this.say('jingle'); this.talk('yay'); }
        if (st.t > 92) this.star = { mode: 'got' };
      }
    } else {
      if (st.mode === 'float') { st.gap += (1.1 + f * 0.05) * dt; if (st.gap > W) this.star = { mode: 'gone' }; }
      if (at(34)) { this.mood('sad', 150); this.talk('sad'); this.popAt = this.t; }
    }
    if (dock <= 0 && !this.off && this.body.onGround) { this.off = true; this.raft.on = false; this.raft.s = this.s; this.cat.raft = false; this.v = T.walk + 0.5; this.body.jump(); this.say('jump'); this.raft.vy += 2; this.splash(this.s - 70, 8, 0.8); }
    if (this.off && this.body.onGround) this.v += (RUN - this.v) * (1 - 0.9 ** dt);
    if (this.off && this.s >= RAFT_SHIFT) { this.go('done'); this.cat.mood = ''; this.cat.scared = 0; this.cat.hop = 0; this.o.onEnd?.(this.ok); }
  }
  /** ดาวกระเด้งขึ้นจากน้ำให้น้องคว้า */
  leapAt(st) { const k = clamp(st.t / 20); return [CAT_X + st.gap + (46 - st.gap) * ease(k), G + 22 - 132 * Math.sin(k * Math.PI * 0.56)]; }
  catHand() { return [CAT_X + 47, this.body.y - 50 - this.cat.hop]; }
  get popping() { return this.popAt != null && this.t - this.popAt < 96; }
  /** ฉากพ้นจอหมดแล้ว */
  get gone() { return this.x(M.to) < -80 && !this.popping; }
  /** พื้นแพสูงต่ำจากเส้นพื้นเท่าไหร่ (บวก = ต่ำลง) */
  get deck() { return this.raft.bob + 1.6 * Math.sin(this.t * 0.055); }

  // ═════════ วาด ═════════
  /** ช่วงบนจอที่เป็นผืนน้ำ ห้ามวาดพื้นดิน · null = แม่น้ำไม่อยู่ในจอ */
  get open() { const a = this.x(M.from), b = this.x(M.to); return a > W + 20 || b < -20 ? null : [a, b]; }
  /** ก่อนตัวน้อง (หลังพื้นดิน) · cam0 = กล้องของฉากตอนเริ่ม */
  draw(c, cam0 = 0) {
    const s = this.s, t = this.t, L = this.x(M.from), R = this.x(M.to); if (L > W + 60) return;
    drawWideRiver(c, L, R, s, t, this.rush, cam0 + this.w);
    drawPassing(c, s, t, L, R, false);
    for (const q of RAFT_TESTS) { const x = this.x(q.at); if (x > -260 && x < W + 260) this.paint(q.id, c, x, t); }
    if (this.star.mode === 'fall') drawHopeStarFall(c, this.x(this.star.at), G + 14, this.star.t * HOPE_FALL.T, t / 60, 3, STAR_R);
    else if (this.star.mode === 'float' || this.star.mode === 'leap') this.drawStar(c, t);
    const rx = CAT_X + (this.raft.on ? (this.raft.fix || 0) : (this.ph === 'intro' ? 0 : this.raft.s) - s);
    if (rx > -160 && rx < W + 160) { const free = this.raft.on ? 1 : 0; if (this.ph === 'intro' && !free) this.rope(c, rx, L); drawRaft(c, rx, G + this.deck, this.raft.rot, t, free * clamp(this.v / 6)); }
    c.fillStyle = '#DDFBFA'; c.strokeStyle = '#1B9BAE'; c.lineWidth = 1.3;
    for (const q of this.drops) { const x = this.x(q.x); c.globalAlpha = clamp((q.life - q.t) / 14); c.beginPath(); c.ellipse(x, q.y, q.r, q.r * 1.25, Math.atan2(q.vx, -q.vy), 0, TAU); c.fill(); c.stroke(); } c.globalAlpha = 1;
  }
  /** จอ iPad: ส่วนใต้ขอบล่างของฉาก (เรียกหลัง fillCoverExt) */
  drawDeep(c, deep) { drawRiverDeep(c, this.x(M.from), this.x(M.to), this.s, deep); }
  paint(id, c, x, t) { if (id === 'log') this.log(c, x, t); else if (id === 'branch') this.branch(c, x, t); else this.spoutDraw(c, x, t); }
  rope(c, rx, L) { c.save(); c.strokeStyle = '#7A4A1E'; c.lineCap = 'round'; for (const [w, col] of [[5, '#6B4018'], [2.8, '#E9C98A']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(L - 10, G + 6); c.quadraticCurveTo((L + rx - 90) / 2, G + 34, rx - 84, G + 12 + this.deck); c.stroke(); } c.restore(); }
  /** ดาวลอยน้ำ: ครึ่งล่างจมนิด มีแสงกับวงคลื่น */
  drawStar(c, t) {
    const st = this.star, leap = st.mode === 'leap', [x, y] = leap ? this.leapAt(st) : [CAT_X + st.gap, G + 16 + 3.2 * Math.sin(t * 0.075) + 26 * Math.sin((st.dip || 0) * Math.PI) * (st.dip || 0)];
    if (x > W + 60) return;
    if (!leap) { c.save(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 2; for (let i = 0; i < 2; i++) { const p = (t * 0.014 + i / 2) % 1; c.globalAlpha = 0.8 * Math.sin(Math.PI * p); c.beginPath(); c.ellipse(x - p * 14, G + 32, 17 + 26 * p, 3.6 + 5 * p, 0, 0, TAU); c.stroke(); } c.restore(); }
    drawHopeStar(c, x, y, STAR_R, t / 60, { bob: false, rot: 0.16 * Math.sin(t * 0.06) });
    if (!leap) wake(c, x, G + 32, 15, t, 9, 0.6);
  }
  log(c, x, t) { const dy = 1.8 * Math.sin(t * 0.08), k = 1.24; c.save(); c.translate(x, G + 26 + dy); c.rotate(0.025 * Math.sin(t * 0.06)); c.scale(k, k); RIVER_PROPS.bananaRiver_Obstacle_Single_02(c, -41, -34, 82, 34); c.restore(); wake(c, x, G + 27, 60, t, 3); wake(c, x - 30, G + 29, 30, t, 7); }
  branch(c, x, t) {
    // กิ่งยื่นจากฝั่ง: ลำต้นยืนบนเกาะหินเล็ก ไม่ได้งอกจากน้ำเฉย ๆ
    c.save(); c.translate(x, 0); RIVER_PROPS.bananaRiver_Obstacle_Crouch_03(c, -70, CROUCH_BOTTOM - 79 + 1.2 * Math.sin(t * 0.03), 140, 79); c.restore();
    drawPiece(c, 'isles', 'rocks', x - 72, G + 20, 1.02); wake(c, x - 72, G + 21, 66, t, 5);
  }
  spoutKick(k) { return 0.12 + 0.88 * k; }
  spoutDraw(c, x, t) { const { k, bubble } = this.spout(); c.save(); c.translate(x, SPOUT_Y); c.scale(SPOUT_K, SPOUT_K); drawGeyser(c, 0, 0, this.spoutKick(k), Math.max(0.5, bubble), t, (HAZARD.geyser.col + 28) / SPOUT_K); c.restore(); wake(c, x, SPOUT_Y + 1, 74, t, 2, 1 + k); }

  /** หลังตัวน้อง: ของเลนหน้า ดาวในมือ กล่องคำพูด ป้าย */
  drawNear(c) { drawPassing(c, this.s, this.t, this.x(M.from), this.x(M.to), true); }
  drawFront(c) {
    const st = this.star, t = this.t;
    if (this.x(M.from) < W) { c.save(); c.beginPath(); c.rect(this.x(M.from) + 30, 0, this.x(M.to) - this.x(M.from) - 60, 900); c.clip(); this.drawNear(c); c.restore(); }
    if (st.mode === 'won') { const [x, y] = this.catHand(), k = ease(clamp(st.t / 9)), z = 1 - ease(clamp((st.t - 74) / 18)); if (z > 0.02) drawHopeStar(c, st.from[0] + (x - st.from[0]) * k, st.from[1] + (y - st.from[1]) * k, STAR_R * z, t / 60, { bob: false }); }
    if (this.flash) { const k = (t - this.flash.f0) / 26; if (k < 1) drawHopeStarBurst(c, this.x(this.flash.at), this.flash.y, k, 18); }
    if (this.spark) { const k = (t - this.spark.f0) / 26; if (k < 1) drawHopeStarBurst(c, CAT_X + 26, this.body.y - 74, k, 9); }
    for (const q of this.talks) this.drawTalk(c, q);
    if (this.ph === 'play' && this.pf < 128) { const k = clamp(this.pf / 14); this.banner(c, 'กระโดด หมอบ แล้วตามดาวไป!', 380, clamp(k * 2) * clamp((128 - this.pf) / 14), 'plum', back(k)); }
    if (this.popping) { const k = (t - this.popAt) / 96; this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ดาวลอยไปกับน้ำแล้ว ไม่เป็นไรนะ', 92 - 10 * ease(k), clamp(k * 9) * clamp((1 - k) * 6), this.ok ? 'gold' : 'plum', back(clamp(k * 7))); }
  }
  drawTalk(c, q) {
    const text = RAFT_LINES[q.key]; if (!text) return;       // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), w = cloudWidth(c, text) / 2 + 12, tx = CAT_X - 12, ty = this.body.y - 104 - this.cat.hop;
    drawCloudTalk(c, { text, x: clamp(tx - 6, w + 12, W - w - 12), y: Math.max(48, ty - 60), tx, ty, k: back(a) * ease(z), tone: 'cat', t: this.f });
  }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.translate(W / 2, y); c.scale(s, s); c.font = '700 22px Mali, Mitr, sans-serif';
    jelly(c, c.measureText(text).width + 54, 42, tone); label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}
