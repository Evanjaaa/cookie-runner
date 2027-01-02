/**
 * มินิเกม "แพกล้วยหนีแก่ง" — ด่าน 3 ของผจญภัยรายสัปดาห์ (ผู้ใช้ออกแบบ 28 ธ.ค. 2026)
 *
 *   น้องวิ่งมาเห็นดาวอยู่บนแพ "อยู่นิ่งๆนะ" → ระหว่างที่น้องวิ่งไปหา ดาวลื่นตกน้ำ โดนน้ำพัดไป → น้องกระโดดขึ้นแพตามไป (ผู้ใช้แก้บท 2 ม.ค. 2027)
 *   → แพล่องตามกระแสเอง ดาวลอยนำหน้า · สามด่าน: ท่อนไม้ (กระโดด) กิ่งไม้ (หมอบ) สายน้ำพุ่ง (กระโดดตอนน้ำหยุด)
 *     แพโคลงตลอดทางเหมือนจะตก · สิ่งกีดขวางอยู่เลนหน้า บังแพกับตัวน้อง · กิ่งไม้เป็นซุ้ม ลำต้นหลังอยู่ไกล ลำต้นหน้าอยู่ใกล้ น้องลอดตรงกลาง
 *   → ระหว่างทางแพโยกแรงสองครั้ง (RAFT_BRACE) ต้องกดสกิลรัว ๆ ช่วยน้องทรงตัว · ไม่กด = ตกแพ ตะเกียกตะกาย จมน้ำ เกมโอเวอร์ แล้วเริ่มใหม่ตั้งแต่ก่อนขึ้นแพ (ผู้ใช้ 2 ม.ค. 2027)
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
import { talking, unread } from './banana-lines.js';
import { RAFT_BRACE as BR, RAFT_HOP, RAFT_LINES, RAFT_MAP as M, RAFT_RUNIN, RAFT_SEE, RAFT_SHIFT, RAFT_SLIP, RAFT_SPEED, RAFT_STOP, RAFT_T as T, raftLineLife } from './raft-setup.js';
import { drawHopeStar, drawHopeStarBurst } from './render/hope-star.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { jelly, label } from './render/mini-banner.js';
import { drawBraceHud, drawCurtain, drawOver, drawSteady, drawSwimFoam, overButton } from './render/raft-brace.js';
import { POST_TIE, drawPassing, drawRaft, drawRiverDeep, drawWideRiver, RAFT_LINE, wake } from './render/raft-river.js';
import { drawGate } from './render/raft-gate.js';
import { drawGeyser } from './render/river-toon.js';
import { droplet, rings, spray } from './render/river-water.js';
import { RIVER_PROPS } from './render/banana-obstacles.js';

const W = VIEW.W, G = GROUND_Y, RUN = SPEED.run, CAT_X = PLAYER_X + BODY.standW / 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

/** ด่านทั้งสาม: at = ระยะที่น้องเจอพอดี · w, top, bot = กล่องชน (น้องยืนบนแพที่ GROUND_Y) */
export const RAFT_TESTS = [
  { id: 'log', at: M.log, w: 50, top: G - 22, bot: G + 20 },
  { id: 'branch', at: M.branch, w: 96, top: G - 124, bot: CROUCH_BOTTOM },
  { id: 'spout', at: M.spout, w: 42, top: G - 22, bot: G + 20 },
];
const CYCLE = 760, SPOUT_K = 1.7, SPOUT_Y = G + 46;   // สายน้ำหนึ่งรอบยาวกี่ px ของแพ · ขยายจากชิ้นในด่าน
export const RAFT_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' } };
const STAR_R = 17, END_FLOW = 5.2, LOG_K = 1.7, LOG_Y = G + 44;
/** ดาวลื่นตกจากแพ: ไถลไปริมแพกี่เฟรม · ลงน้ำเฟรมไหน · ตกห่างกลางแพกี่ px */
const SLIP = { edge: 30, wet: 56, at: 172 };
/** จุดที่แพโคลงเหมือนน้องจะตก (ระยะ) — เกริ่นก่อนถึงจังหวะโยกแรงจริง ๆ (RAFT_BRACE) ที่ต้องกดสกิล */
const TIPS = [520], TIP_W = 250;
/** ตกน้ำ: เซไปริมแพ → กลิ้งลงน้ำ → จมมิด → โผล่มาตะเกียกตะกาย → หมดแรง → จมหาย → ขึ้นป้าย (เฟรม) · SWIM = จุดที่ลอยคอ ห่างจากน้องตอนยืน x ต่ำจากพื้น y */
const SINK = { edge: 20, wet: 44, dive: 56, up: 74, tire: 164, under: 246, card: 290 }, SWIM = { x: 152, y: 42 }, EDGE = 82, FLOAT = 37;

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class RaftRun {
  /** o: { body, seed, rate, flow, sound(name), onStar(), onEnd(ok) } */
  constructor(o = {}) {
    this.o = { ...RAFT_SPEED, ...o }; this.body = o.body; this.fx = rng((o.seed ?? 7) * 31 + 5);
    this.f = 0; this.t = 0; this.ph = 'intro'; this.pf = 0; this.w = 0; this.v = RUN;
    this.star = { mode: 'sit', t: 0, gap: 0 };           // sit (บนแพ) → slip → float → leap → won → got (หรือ gone ลอยหายไป)
    this.cue = 'run'; this.cueT = 0;                     // ขั้นของช่วงเปิดเรื่อง
    this.raft = { s: 0, bob: 0, vy: 0, rot: 0, vr: 0, on: false, wob: 0, sway: 0, lift: 0, tip: 0, storm: 0, fear: 0, beat: 0, heel: 0 };
    this.brace = null; this.braced = 0; this.fall = null; this.curtain = null;      // โยกแรงอยู่ · ผ่านมากี่ครั้ง · กำลังตกน้ำ · ม่านตอนเริ่มใหม่
    this.next = 0; this.marks = []; this.bump = 0; this.rush = 0.25; this.ok = null;
    this.drops = []; this.talks = [];
    this.cat = { speedK: 1, stand: false, mood: '', scared: 0, hop: 0, raft: false, lean: 0, vl: 0, dx: 0 };
  }
  get s() { return this.w - RAFT_RUNIN; }
  /** กล้องของด่านเดินไปเท่าไหร่ · ฉากเลื่อนเพิ่มเองเท่าไหร่ */
  get cam() { return Math.min(this.w, RAFT_RUNIN) + Math.max(0, this.w - RAFT_RUNIN - RAFT_SHIFT); }
  get shift() { return clamp(this.w - RAFT_RUNIN, 0, RAFT_SHIFT); }
  get wins() { return this.marks.filter(Boolean).length; }
  /** ระยะ → x บนจอ */
  x(at) { return CAT_X + at - this.s; }
  say(name, ...a) { this.o.sound?.(name, ...a); }
  talk(key) { this.talks = [{ key, t: 0, ...raftLineLife(key) }]; }
  go(ph) { this.ph = ph; this.pf = 0; }

  // ── ปุ่มของเกม ──
  jump() {
    if (this.ph === 'over') return this.retry();
    if (this.ph !== 'play' || this.brace) return false;
    const kind = this.body.jump(); if (!kind || kind === 'held') return false;
    if (kind === 'single') { this.raft.vy += 1.5; this.splash(this.s - 60, 5, 0.5); } this.say(kind === 'single' ? 'jump' : 'double'); return true;
  }
  /** ปุ่มสกิล: แพโยกแรง = ช่วยน้องทรงตัว (ต้องกดรัว ๆ) */
  skill() {
    if (this.ph === 'over') return this.retry();
    const B = this.brace; if (!B || this.ph !== 'play') return false;
    B.hold = Math.min(1, B.hold + BR.tap); B.full ||= B.hold >= 1; B.tap = 1; B.n++; this.cat.vl -= 0.012 * Math.sign(this.cat.lean); this.splash(this.s + (B.n % 2 ? 78 : -78), 3, 0.5); this.say(B.n % 3 === 1 ? 'swish' : 'pat'); return true;
  }
  slide(on) { this.body.slide(on && this.ph === 'play' && !this.brace); if (on && this.ph === 'play' && !this.brace && !this.ducked) { this.ducked = true; this.say('swish'); } if (!on) this.ducked = false; }

  // ── เดินเวลา ──
  step(dt = 1) { for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left)); }
  tick(raw) {
    const slow = this.ph === 'intro' && !this.hopped ? 1 - (1 - this.o.rate) * ease(clamp((this.f - 20) / 40)) : 1;
    const dt = raw * slow * (this.freeze > 0 ? 0.12 : 1); if (this.freeze > 0) this.freeze -= raw;
    const w0 = this.w; this.f += dt; this.t += raw; this.pf += dt;
    if (this.ph === 'intro') this.intro(dt); else if (this.ph === 'play') this.play(dt); else if (this.ph === 'end') this.end(dt); else if (this.ph === 'sink') this.sink(dt); else if (this.ph === 'over') this.v = 0; else this.v = RUN;
    if (this.curtain && !this.lift(raw)) this.curtain = null;
    this.w += this.v * dt;
    const air = !this.body.onGround; this.body.step(this.cat.raft && !air ? 0 : this.v, raw * (this.freeze > 0 ? 0.12 : 1));
    if (air && this.body.onGround && this.ph !== 'done') this.landed();
    if (this.ph === 'play') this.meet();
    // แพ: ลอยขึ้นลงด้วยสปริงนุ่ม ๆ + คลื่น
    const R = this.raft; R.vy += (-R.bob * 0.05 - R.vy * 0.1) * dt; R.bob += R.vy * dt; R.vr += (-R.rot * 0.045 - R.vr * 0.075) * dt; R.rot += R.vr * dt;
    if (R.on) R.s = this.s; if (R.fix) R.fix *= 0.9 ** dt; this.rock(dt);
    this.bump = Math.max(0, this.bump - dt / 58);
    const c = this.cat; c.speedK = Math.max(0, this.w - w0) / (RUN * raw); c.stand = (c.raft || (this.ph === 'intro' && this.v < 0.7)) && this.body.onGround && !this.body.sliding; this.balance(dt); c.scared = Math.max(0, c.scared - dt / 34);
    if (c.moodFor > 0 && (c.moodFor -= dt) <= 0) c.mood = '';
    for (const q of this.drops) { q.t += dt; q.vy += 0.34 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } this.drops = this.drops.filter((q) => q.t < q.life && q.y < G + 60);
    for (const q of this.talks) q.t += raw; this.talks = this.talks.filter(talking);
  }
  mood(m, n = 50) { this.cat.mood = m; this.cat.moodFor = n; }
  /** น้ำกระเซ็นที่ระยะ at */
  splash(at, n, power = 1, y = G + RAFT_LINE) { for (let i = 0; i < n; i++) { const r = this.fx; this.drops.push({ x: at + (r() - 0.5) * 60 * power, y, vx: (r() - 0.5) * 5 * power, vy: -(2 + r() * 5) * power, r: 2 + r() * 3.4, t: 0, life: 46 }); } }

  /** เปิดเรื่องทีละขั้น: ขั้นถัดไปเริ่มเมื่อประโยคก่อนหน้าอ่านจบจริง แก้บทสั้นยาวแค่ไหนก็ไม่ตัดกัน */
  intro(dt) {
    const st = this.star, left = -RAFT_STOP - this.s, read = !unread(this.talks), q = (this.cueT += dt), next = (n) => { this.cue = n; this.cueT = 0; };
    // วิ่งมาเห็นดาว → ผ่อนฝีเท้าวิ่งไปหา ดาวตกต่อหน้าต่อตา → เบรกริมท่า → คุยจบแล้วออกวิ่งอีกครั้ง
    if (!this.hopped) {
      const want = this.cue === 'go' ? T.walk : Math.min(this.cue === 'run' ? RUN : 3.9, Math.sqrt(0.3 * Math.max(0, left)));
      this.v = this.cue !== 'go' && left < 0.4 ? 0 : this.v + clamp(want - this.v, -0.24, 0.23) * dt;
    }
    if (this.cue === 'run') { if (this.s >= -RAFT_SEE) { this.talk('wait'); this.mood('happy', 400); this.say('huh'); next('wait'); } }
    else if (this.cue === 'wait') { if (this.s >= -RAFT_SLIP) { this.star = { mode: 'slip', t: 0 }; this.cat.mood = ''; this.say('swish'); next('slip'); } }
    else if (this.cue === 'slip') {
      const was = st.t; st.t += dt;
      if (was < SLIP.edge - 8 && st.t >= SLIP.edge - 8) { this.mood('hurt', 90); this.cat.scared = 1; }
      if (st.t >= SLIP.wet) { this.star = { mode: 'float', gap: SLIP.at - this.s, dip: 1 }; this.splash(SLIP.at, 18, 1.25); this.say('splash'); this.raft.vr -= 0.012; next('wet'); }
    }
    else if (this.cue === 'wet') { if (read && q > 10) { this.talk('star'); next('star'); } }
    else if (this.cue === 'star') { if (read && q > 10) { this.talk('raft'); this.mood('happy', 400); this.say('huh'); next('raft'); } }
    else if (this.cue === 'again') { if (!this.curtain) { this.talk('raft'); this.mood('happy', 400); this.say('huh'); next('raft'); } }      // เริ่มใหม่หลังเกมโอเวอร์
    else if (this.cue === 'raft') { if (read && q > 10) next('go'); }
    this.float(dt, 480);
    // ถึงริมฝั่ง: กระโดดขึ้นแพเอง
    if (!this.hopped && this.s >= -RAFT_HOP) { this.hopped = true; this.v = T.walk; this.body.jump(); this.say('jump'); }
  }
  /** แพโคลงไม่หยุดเหมือนจะพลิก: สองคลื่นจังหวะไม่ลงตัวซ้อนกัน + ช่วงที่เกือบตก (TIPS) + หัวแพเกยสิ่งกีดขวางที่ลอดใต้แพ */
  rock(dt) {
    const R = this.raft, t = this.t, on = R.on, calm = this.ph === 'end' ? clamp((M.dock - this.s) / 620) : 1;
    R.wob += ((on ? (0.62 + 0.42 * this.rush) * (0.2 + 0.8 * calm) : 0.16) - R.wob) * 0.035 * dt;
    let tip = 0; if (on && this.ph === 'play') for (const at of TIPS) tip = Math.max(tip, ease(clamp(1 - Math.abs(this.s - at) / TIP_W)));
    if (tip > 0.5 && R.tip <= 0.5) { this.mood('hurt', 52); this.cat.scared = Math.max(this.cat.scared, 0.9); this.say('startle'); } R.tip = tip;
    // โยกแรง (รอให้กดสกิล): แกว่งเป็นจังหวะเดียวใหญ่ ๆ ยิ่งทรงตัวไม่อยู่ยิ่งแกว่งมาก · ตกน้ำ = แพเอียงไปทางที่น้องหล่น
    const B = this.brace, fell = this.ph === 'sink'; R.storm += ((B ? 1 : 0) - R.storm) * (B ? 0.07 : 0.05) * dt; R.fear += ((B ? 1 - B.hold : fell ? 0.6 : 0) - R.fear) * 0.08 * dt; R.beat += (0.1 + 0.045 * R.fear) * dt;
    R.heel = fell ? ease(clamp(this.pf / SINK.edge)) * (1 - ease(clamp((this.pf - SINK.wet + 8) / 30))) : 0; if (B) R.vy += 0.24 * Math.sin(t * 0.11) * dt;
    // ท่อนไม้กับหินน้ำพุ่งดันใต้แพ: ขอบขวายกก่อน แล้วค่อยเป็นขอบซ้าย
    let ride = 0, lift = 0; if (on) for (const q of RAFT_TESTS) if (q.id !== 'branch') { const d = (this.x(q.at) - CAT_X) / 78, k = Math.exp(-d * d) * (q.id === 'log' ? 1 : 0.7); ride -= 0.17 * d * k; lift += 8 * k; }
    const was = R.sway, wild = Math.max(tip, 1.5 * R.storm); R.lift = lift;
    R.sway = (R.wob * (0.112 * Math.sin(t * 0.069) + 0.062 * Math.sin(t * 0.113 + 1.3)) + tip * 0.15 * Math.sin(t * 0.15) + ride + R.storm * (0.15 + 0.22 * R.fear) * (1 - 0.3 * (B?.tap || 0)) * Math.sin(R.beat)) * (1 - R.heel) + 0.4 * R.heel;
    // ขอบแพฟาดน้ำตอนเอียงสุด
    const now = Math.sign(R.sway - was); if (on && R.dir && now && now !== R.dir && Math.abs(R.sway) > 0.07) this.splash(this.s + Math.sign(R.sway) * 88, 3 + Math.round(5 * wild), 0.5 + 0.35 * wild); R.dir = now || R.dir;
  }
  /** แพเอียงเท่าไหร่ตอนนี้ (เรเดียน · บวก = ขอบขวาจม) */
  get tilt() { const R = this.raft, top = 0.26 + 0.17 * Math.max(R.storm, R.heel); return clamp(R.rot + R.sway, -top, top); }
  /** น้องเอนตัวสวนแพกันตก เท้าไถลไปทางที่แพเอียงนิดหน่อย (ภาพอย่างเดียว กล่องชนอยู่ที่เดิม) */
  balance(dt) {
    const c = this.cat, k = this.tilt, { storm: st, fear } = this.raft; if (this.fall) { c.dx = this.fall.dx; c.lean = this.fall.rot; return; }
    const want = !c.raft || !this.body.onGround ? 0 : this.body.sliding ? k * 0.9 : -k * 1.15 + 0.1 * st * fear * Math.sin(this.t * 0.42), slip = 9 + st * (10 + 34 * fear);
    c.vl += ((want - c.lean) * 0.09 - c.vl * 0.16) * dt; c.lean += c.vl * dt; c.dx += ((c.stand && c.raft ? clamp(k * (62 + 70 * st), -slip, slip) : 0) - c.dx) * 0.12 * dt;
  }
  /** กลางแพอยู่ตรงไหนบนจอ */
  get raftX() { const R = this.raft; return CAT_X + (R.on ? R.fix || 0 : (this.ph === 'intro' ? 0 : R.s) - this.s); }
  /** ดาวบนแพ: ซนไม่อยู่นิ่ง ขยับไปทางขอบขวาเรื่อย ๆ แล้วลื่นตก → [x, y, เอียง] */
  starOnRaft() {
    const st = this.star, t = this.t, k = this.tilt, x0 = this.raftX, y0 = G + this.deck - STAR_R + 3, walk = this.cue === 'wait' ? ease(clamp(this.cueT / 70)) : this.cue === 'run' ? 0 : 1;
    const u = -8 + 52 * walk + 7 * Math.sin(t * 0.08), hop = 7 * Math.abs(Math.sin(t * 0.11)); if (st.mode === 'sit') { st.u = u; return [x0 + u, y0 - hop + u * k, 0.2 * Math.sin(t * 0.11)]; }
    st.u0 ??= u; const a = ease(clamp(st.t / SLIP.edge)), b = clamp((st.t - SLIP.edge) / (SLIP.wet - SLIP.edge)), e = st.u0 + (92 - st.u0) * a, x = e + (SLIP.at - 92) * b;
    return [x0 + x, y0 + Math.min(x, 92) * k - 40 * Math.sin(Math.PI * clamp(b * 0.86)) * (b > 0 ? 1 : 0) + 54 * b * b, 0.2 + 1.2 * a * a + 4.2 * b];
  }
  /** ดาวลอยนำหน้า: gap = ห่างจากน้องกี่ px ค่อย ๆ ไหลไปหาค่าที่ควรเป็น */
  float(dt, want, k = 0.018) { const st = this.star; if (st.mode !== 'float') return; const d = (want - st.gap) * k; st.gap += clamp(d, -2.4, 3.4) * dt; if (st.dip > 0) st.dip = Math.max(0, st.dip - dt / 40); }
  landed() {
    this.say('land');
    if (this.ph === 'intro') { const R = this.raft; R.on = true; R.fix = -this.s; this.cat.raft = true; R.vy = 3; R.vr = 0.022; this.splash(this.s - 70, 9, 0.9); this.splash(this.s + 70, 9, 0.9); this.say('splash'); this.v = 3; this.go('play'); }
    else if (this.cat.raft) { this.raft.vy += 1.6; this.splash(this.s + 80, 4, 0.5); }
  }
  get gap() { return clamp(400 - 85 * this.wins + 95 * (this.marks.length - this.wins), 150, 610); }

  play(dt) {
    const B = this.brace, k = this.marks.length, want = B ? 1.2 * clamp((B.at + BR.room - this.s) / 90) : this.o.flow * (1 - 0.52 * ease(this.bump)); this.v += (want - this.v) * (1 - 0.95 ** dt);
    if (B) this.hang(dt, B); else if (this.s >= BR.at[this.braced] && this.body.onGround) this.startBrace();
    if (this.ph !== 'play') return;
    this.rush += (0.45 + 0.28 * k + (B ? 0.4 : 0) - this.rush) * 0.02 * dt; this.float(dt, this.gap);
    const q = RAFT_TESTS[this.next]; if (q && this.warned !== q.id && this.x(q.at) < (q.id === 'spout' ? 1010 : 920)) { this.warned = q.id; this.talk(q.id); this.say('huh'); }
    this.raft.vy += 0.13 * Math.sin(this.t * 0.07) * dt;      // คลื่นยกแพขึ้นลง (การเอียงอยู่ใน rock)
    if (this.s >= M.end) { this.ok = this.wins >= 2; this.body.slide(false); this.go('end'); }
  }
  // ── แพโยกแรง ──
  startBrace() { this.body.slide(false); this.ducked = false; this.raft.beat = 0; this.brace = { at: this.s, t: 0, hold: BR.start, tap: 0, n: 0 }; this.mood('hurt', 1e9); this.cat.scared = 1; this.talk('brace'); this.say('startle'); this.say('splash'); this.splash(this.s - 90, 12, 1.1); this.splash(this.s + 90, 12, 1.1); }
  /** หลอดทรงตัวลดลงเรื่อย ๆ กดสกิลหนึ่งครั้งได้คืนหน่อยหนึ่ง · เต็มหลอด (หรือประคองไว้ได้จนคลื่นผ่านไป) = รอด · หมดหลอด = ตกน้ำ */
  hang(dt, B) {
    const was = B.hold; B.t += dt; B.tap = Math.max(0, B.tap - dt / 9); if (B.t > BR.grace) B.hold -= BR.start / (this.o.hold * 60 - BR.grace) * (this.braced ? BR.hard : 1) * dt;
    if (was >= 0.3 && B.hold < 0.3) { this.cat.scared = 1; this.say('startle'); }
    if (B.hold <= 0) return this.topple();
    if ((B.full && B.t >= BR.least) || B.t >= BR.most) { this.brace = null; this.braced++; this.steady = this.t; this.held = B; for (const q of this.talks) q.t = Math.max(q.t, q.life - 7); this.mood('happy', 70); this.spark = { f0: this.t }; this.say('jingle'); }
  }
  topple() {
    const c = this.cat; this.held = this.brace; this.brace = null; this.talks = []; this.mood('hurt', 1e9); c.scared = 1; this.say('startle');
    this.fall = { dx: c.dx, rot: c.lean, deep: -SWIM.y, x0: c.dx, r0: c.lean, swim: false, up: false, tired: false, slap: 0, foam: 0, air: null }; this.go('sink');
  }
  /** ตกแพแล้วจมน้ำ · deep = เท้าอยู่ต่ำกว่าผิวน้ำกี่ px (FLOAT = ลอยคอ) */
  sink(dt) {
    const f = this.pf, F = this.fall, at = (n) => f - dt < n && f >= n, part = (a, b) => clamp((f - a) / (b - a)), x = this.s + SWIM.x, line = G + SWIM.y, S = SINK;
    this.v *= 0.92 ** dt; this.float(dt, 500); this.rush += (0.45 - this.rush) * 0.02 * dt;
    if (f < S.edge) { const k = ease(f / S.edge); F.dx = F.x0 + (EDGE - F.x0) * k; F.rot = F.r0 + (0.4 - F.r0) * k + 0.12 * Math.sin(f * 1.1) * (1 - k); F.deep = F.d0 = this.deck + F.dx * Math.tan(this.tilt) - SWIM.y; F.r1 = F.rot; }
    else if (f < S.wet) { const k = part(S.edge, S.wet); F.swim = true; F.dx = EDGE + (SWIM.x - EDGE) * k; F.deep = F.d0 + (50 - F.d0) * k * k - 52 * Math.sin(Math.PI * k) * (1 - 0.35 * k); F.rot = F.r1 + 1.8 * k; }
    else if (f < S.dive) { const k = part(S.wet, S.dive); F.dx = SWIM.x; F.deep = 50 + 100 * k; F.rot = F.r1 + 1.8 + 0.5 * k; }
    else if (f < S.up) { const k = part(S.dive, S.up); F.up = true; F.deep = 150 + (FLOAT - 150) * back(k); F.rot = -0.2 * (1 - k); }
    else if (f < S.tire) { const q = f - S.up; F.deep = FLOAT + 5 * Math.sin(q * 0.19) + 4 * Math.sin(q * 0.07); F.rot = 0.2 * Math.sin(q * 0.165); F.slap = 0.5 - 0.5 * Math.cos(q * 0.33); F.d0 = F.deep; F.r1 = F.rot; }
    else { const k = part(S.tire, S.under); F.tired = true; F.slap += (-0.12 + 0.16 * Math.sin((f - S.tire) * 0.4) - F.slap) * 0.14 * dt;      // ตัวเอนไปข้าง ๆ แขนชูโบก อุ้งเท้าเป็นอย่างสุดท้ายที่พ้นน้ำ
      F.deep = F.d0 + (72 - F.d0) * ease(clamp(k / 0.42)) - 12 * Math.sin(Math.PI * clamp(k * 3.4)) + 7 * clamp((k - 0.42) / 0.26) + 100 * clamp((k - 0.66) / 0.34) ** 1.6;      // ค่อย ๆ มิดหัว ค้างโบกอุ้งเท้าอยู่ครู่หนึ่ง แล้วจมหาย
      F.rot = F.r1 + (-1.3 - F.r1) * ease(clamp(k * 1.5)) + 0.07 * Math.sin((f - S.tire) * 0.3); }
    F.foam = clamp((f - S.dive) / 14) * clamp((S.under - f) / 16); if (f > S.under - 26) F.air = f - S.under + 26;
    if (at(S.wet)) { this.cat.scared = 0; this.splash(x, 30, 1.5, line); this.say('splash'); this.raft.vr -= 0.03; this.raft.vy -= 2.2; }
    if (at(S.up - 8)) { this.splash(x, 12, 1, line); this.say('splash'); this.talk('sink'); this.say('startle'); }
    for (let n = S.up + 6, i = 0; n < S.tire; n += 12, i++) if (at(n)) { this.splash(x + (i % 2 ? 36 : -36), 4, 0.72, line); if (i % 3 === 1) this.say('swish'); }
    if (at(S.tire + 10)) this.splash(x + 20, 6, 0.8, line);
    for (const n of [6, 17, 30]) if (at(S.under + n)) this.say('bubblePop');
    if (at(S.card)) { this.go('over'); this.say('upFail'); }
  }
  /** กดเล่นใหม่: ม่านปิด → กลับไปยืนริมท่าก่อนขึ้นแพ ดาวลอยรออยู่ → ม่านเปิด */
  retry() { if (this.pf < 26 || this.curtain) return false; this.curtain = { t: 0 }; this.say('jingle'); return true; }
  lift(raw) { const q = this.curtain; q.t += raw; if (q.t >= 16 && !q.done) { q.done = true; this.restart(); } return q.t < 46; }
  restart() {
    this.go('intro'); this.w = RAFT_RUNIN - RAFT_STOP; this.v = 0; this.hopped = false; this.cue = 'again'; this.cueT = 0; this.star = { mode: 'float', t: 0, gap: SLIP.at - this.s };
    Object.assign(this.raft, { s: 0, bob: 0, vy: 0, rot: 0, vr: 0, on: false, fix: 0, sway: 0, lift: 0, tip: 0, storm: 0, fear: 0, heel: 0 });
    Object.assign(this.cat, { mood: '', moodFor: 0, scared: 0, hop: 0, raft: false, lean: 0, vl: 0, dx: 0, stand: true }); this.body.slide(false); this.ducked = false;
    Object.assign(this, { next: 0, marks: [], bump: 0, rush: 0.25, ok: null, drops: [], talks: [], warned: null, brace: null, braced: 0, held: null, steady: null, fall: null, flash: null, spark: null });
  }
  /** ตกน้ำหรือขึ้นป้ายเกมโอเวอร์อยู่ (ซ่อนปุ่มกระโดด หมอบ สกิล) */
  get down() { return this.ph === 'sink' || this.ph === 'over'; }
  hot(x, y) { this.hover = this.ph === 'over' && overButton(x, y); return this.hover; }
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
    if (this.off && this.s >= RAFT_SHIFT) { this.go('done'); Object.assign(this.cat, { mood: '', scared: 0, hop: 0, lean: 0, vl: 0, dx: 0 }); this.o.onEnd?.(this.ok); }
  }
  /** ดาวกระเด้งขึ้นจากน้ำให้น้องคว้า */
  leapAt(st) { const k = clamp(st.t / 20); return [CAT_X + st.gap + (46 - st.gap) * ease(k), G + 22 - 132 * Math.sin(k * Math.PI * 0.56)]; }
  catHand() { return [CAT_X + 47, this.body.y - 50 - this.cat.hop]; }
  get popping() { return this.popAt != null && this.t - this.popAt < 96; }
  /** ฉากพ้นจอหมดแล้ว */
  get gone() { return this.x(M.to) < -80 && !this.popping; }
  /** พื้นแพสูงต่ำจากเส้นพื้นเท่าไหร่ (บวก = ต่ำลง) */
  get deck() { return this.raft.bob + 1.6 * Math.sin(this.t * 0.055) - this.raft.lift; }
  /** น้องยืนบนแพที่เอียง: เท้าอยู่ต่ำจากเส้นพื้นเท่าไหร่ */
  get feet() { return this.deck + this.cat.dx * Math.tan(this.tilt); }
  /** ตัวน้องสูงกว่าจุดที่ Player ยืนเท่าไหร่ (ลบ = ต่ำกว่า) */
  get catHop() { return this.fall ? -(SWIM.y + this.fall.deep) : this.cat.raft && this.body.onGround ? -this.feet : 0; }

  // ═════════ วาด ═════════
  /** ช่วงบนจอที่เป็นผืนน้ำ ห้ามวาดพื้นดิน · null = แม่น้ำไม่อยู่ในจอ */
  get open() { const a = this.x(M.from), b = this.x(M.to); return a > W + 20 || b < -20 ? null : [a, b]; }
  /** ก่อนตัวน้อง (หลังพื้นดิน) · cam0 = กล้องของฉากตอนเริ่ม */
  draw(c, cam0 = 0) {
    const s = this.s, t = this.t, L = this.x(M.from), R = this.x(M.to); if (L > W + 60) return;
    drawWideRiver(c, L, R, s, t, this.rush); this.cam0 = cam0;
    drawPassing(c, s, t, L, R, false);
    this.shown((q, x) => { if (q.id === 'branch') drawGate(c, x, t, false); });      // ลำต้นหลังของซุ้มอยู่ฝั่งไกล ชิ้นอื่นอยู่เลนหน้าทั้งหมด (drawFront)
    if (this.star.mode === 'float' || this.star.mode === 'leap') this.drawStar(c, t);
    if (this.fall && this.pf > SINK.wet && this.pf < SINK.card + 40) rings(c, CAT_X + SWIM.x, G + SWIM.y, 30, t, 4);
    const rx = this.raftX;
    if (rx > -160 && rx < W + 160) { const free = this.raft.on ? 1 : 0; if (this.ph === 'intro' && !free) this.rope(c, rx, L); drawRaft(c, rx, G + this.deck, this.tilt, t, free * clamp(this.v / 6)); }
    if (this.star.mode === 'sit' || this.star.mode === 'slip') { const [x, y, rot] = this.starOnRaft(); if (x < W + 60) drawHopeStar(c, x, y, STAR_R, t / 60, { bob: false, rot }); }
    this.drops.forEach((q, i) => { const x = this.x(q.x), a = clamp((q.life - q.t) / 14); if (i % 3 === 0) spray(c, 'clump' + (i >> 2 & 3), x, q.y, q.r * 8, q.r * 7.4, a * 0.75, i); else droplet(c, x, q.y, q.r * 0.62, q.vx, q.vy, a); });
  }
  /** จอ iPad: ส่วนใต้ขอบล่างของฉาก (เรียกหลัง fillCoverExt) */
  drawDeep(c, deep) { drawRiverDeep(c, this.x(M.from), this.x(M.to), this.s, this.t, this.rush, deep, (this.cam0 || 0) + this.w); }
  /** สิ่งกีดขวางที่อยู่ในจอ */
  shown(fn) { for (const q of RAFT_TESTS) { const x = this.x(q.at); if (x > -260 && x < W + 260) fn(q, x); } }
  paint(id, c, x, t) { if (id === 'log') this.log(c, x, t); else if (id === 'branch') drawGate(c, x, t, true); else this.spoutDraw(c, x, t); }
  rope(c, rx, L) { c.save(); c.strokeStyle = '#7A4A1E'; c.lineCap = 'round'; for (const [w, col] of [[5, '#6B4018'], [2.8, '#E9C98A']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(L + POST_TIE.x + 5, G + POST_TIE.y); c.quadraticCurveTo((L + rx - 90) / 2, G + 30, rx - 84, G + 12 + this.deck); c.stroke(); } c.restore(); }
  /** ดาวลอยน้ำ: ครึ่งล่างจมนิด มีแสงกับวงคลื่น */
  drawStar(c, t) {
    const st = this.star, leap = st.mode === 'leap', [x, y] = leap ? this.leapAt(st) : [CAT_X + st.gap, G + 16 + 3.2 * Math.sin(t * 0.075) + 26 * Math.sin((st.dip || 0) * Math.PI) * (st.dip || 0)];
    if (x > W + 60) return;
    if (!leap) rings(c, x, G + 32, 18, t);
    drawHopeStar(c, x, y, STAR_R, t / 60, { bob: false, rot: 0.16 * Math.sin(t * 0.06) });
    if (!leap) wake(c, x, G + 32, 15, t, 9, 0.6);
  }
  log(c, x, t) { const dy = 2 * Math.sin(t * 0.08), k = LOG_K; c.save(); c.translate(x, LOG_Y + dy); c.rotate(0.03 * Math.sin(t * 0.06)); c.scale(k, k); RIVER_PROPS.bananaRiver_Obstacle_Single_02(c, -41, -34, 82, 34); c.restore(); wake(c, x, LOG_Y + 1, 84, t, 3); wake(c, x - 40, LOG_Y + 3, 40, t, 7); }
  spoutKick(k) { return 0.12 + 0.88 * k; }
  spoutDraw(c, x, t) { const { k, bubble } = this.spout(); c.save(); c.translate(x, SPOUT_Y); c.scale(SPOUT_K, SPOUT_K); drawGeyser(c, 0, 0, this.spoutKick(k), Math.max(0.5, bubble), t, (HAZARD.geyser.col + 28) / SPOUT_K); c.restore(); wake(c, x, SPOUT_Y + 1, 74, t, 2, 1 + k); }

  /** บังตัวน้อง: ของเลนหน้า สิ่งกีดขวาง ดาวในมือ กล่องคำพูด ป้าย */
  drawNear(c) { drawPassing(c, this.s, this.t, this.x(M.from), this.x(M.to), true); }
  drawFront(c) {
    const st = this.star, t = this.t; if (this.fall?.swim) drawSwimFoam(c, CAT_X + SWIM.x, G + SWIM.y, this.fall, t);
    if (this.x(M.from) < W) { c.save(); c.beginPath(); c.rect(this.x(M.from) + 30, 0, this.x(M.to) - this.x(M.from) - 60, 900); c.clip(); this.drawNear(c); c.restore(); }
    this.shown((q, x) => this.paint(q.id, c, x, t));
    if (st.mode === 'won') { const [x, y] = this.catHand(), k = ease(clamp(st.t / 9)), z = 1 - ease(clamp((st.t - 74) / 18)); if (z > 0.02) drawHopeStar(c, st.from[0] + (x - st.from[0]) * k, st.from[1] + (y - st.from[1]) * k, STAR_R * z, t / 60, { bob: false }); }
    if (this.flash) { const k = (t - this.flash.f0) / 26; if (k < 1) drawHopeStarBurst(c, this.x(this.flash.at), this.flash.y, k, 18); }
    if (this.spark) { const k = (t - this.spark.f0) / 26; if (k < 1) drawHopeStarBurst(c, CAT_X + 26, this.body.y - 74, k, 9); }
    for (const q of this.talks) this.drawTalk(c, q);
    if (this.brace) drawBraceHud(c, { hold: this.brace.hold, tap: this.brace.tap, a: clamp(this.brace.t / 12), t }); else if (this.held) { const q = this.fall ? this.pf : t - this.steady; if (q < 12) drawBraceHud(c, { hold: this.fall ? 0 : 1, tap: 0, a: 1 - q / 12, t }); else if (!this.fall && q < 84) drawSteady(c, (q - 12) / 72, back(clamp((q - 12) / 14))); }
    if (this.ph === 'play' && this.pf < 128) { const k = clamp(this.pf / 14); this.banner(c, 'กระโดด หมอบ แล้วตามดาวไป!', 380, clamp(k * 2) * clamp((128 - this.pf) / 14), 'plum', back(k)); }
    if (this.ph === 'over') drawOver(c, this.pf, this.hover);
    if (this.curtain) { const q = this.curtain.t; drawCurtain(c, q < 16 ? ease(q / 16) : 1 - ease(clamp((q - 22) / 24))); }
    if (this.popping) { const k = (t - this.popAt) / 96; this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ดาวลอยไปกับน้ำแล้ว ไม่เป็นไรนะ', 92 - 10 * ease(k), clamp(k * 9) * clamp((1 - k) * 6), this.ok ? 'gold' : 'plum', back(clamp(k * 7))); }
  }
  drawTalk(c, q) {
    const text = RAFT_LINES[q.key]; if (!text) return;       // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), w = cloudWidth(c, text) / 2 + 12, tx = CAT_X - 12 + (this.fall ? SWIM.x + 6 : 0), ty = this.fall ? G + SWIM.y - 62 : this.body.y - 104 - this.cat.hop;
    drawCloudTalk(c, { text, x: clamp(tx - 6, w + 12, W - w - 12), y: Math.max(48, ty - 60), tx, ty, k: back(a) * ease(z), tone: 'cat', t: this.f });
  }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.translate(W / 2, y); c.scale(s, s); c.font = '700 22px Mali, Mitr, sans-serif';
    jelly(c, c.measureText(text).width + 54, 42, tone); label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}
