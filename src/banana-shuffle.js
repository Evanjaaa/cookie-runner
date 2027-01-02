/**
 * มินิเกม Banana Star Shuffle — ท้ายด่าน 1 ของผจญภัยรายสัปดาห์ (ผู้ใช้เล่าเรื่องเอง 28 ธ.ค. 2026)
 *
 *   ดาวร่วงจากฟ้าลงมาลอยรอ → น้องแมววิ่งจะไปเก็บ → จู่ ๆ ดินสั่น น้องตกใจวิ่งถอยหลังกลับมา
 *   → ต้นกล้วยผุดจากดินตรงนั้น ดาวกระเด็นไปทางน้องแมว ต้นยืดใบมือข้างเดียวกางออกไปตะครุบ ดึงกลับมากอดเก็บเข้าตัว
 *   → น้องถามว่าต้องทำยังไงถึงจะคืน ต้นกล้วยพูด "งั้นก็เล่นเกมซะ!" ดินสั่นอีกรอบ อีก 2 ต้นหน้าตาเหมือนกันโผล่ขึ้นมาตรงประโยคนี้ → ชวนทายดาว น้องรับคำท้า (ผู้ใช้ 2 ม.ค. 2027)
 *   → รอบข้างมืดลง เหลือแสงส่องที่ต้นกล้วย เพลงที่เบาอยู่ดังขึ้นเป็นปกติ → วิ่งสลับที่ ดินกระจาย (ช้าพอให้มองตามทัน)
 *   → เลือกต้นที่ตะครุบดาวภายใน 10 วิ: ถูก = เปิดใบยื่นดาวคืนแล้วมุดดิน · ผิด = สั่นโกรธแล้วมุดหนีไปพร้อมดาว · หมดเวลา = ยึดดาวไปเลย (ไม่เสียหัวใจทั้งสองแบบ ผู้ใช้ 2 ม.ค. 2027)
 *   → วิ่งต่อ
 *
 * ไฟล์นี้คุมเรื่อง จังหวะ และวาดทั้งฉาก (หน้าแล็บ shuffle-lab.html กับเกมใช้ตัวเดียวกัน)
 * เวลานับเป็นเฟรม 60/วิ · สุ่มด้วยเมล็ดเดียวกัน = เล่นซ้ำได้เหมือนเดิมทุกครั้ง
 */
import { createTree, poseTree, stepTree, lookTree, drawMagicBanana, treePoint, leafPoint, palmPoint, facePoint, warmTree, drawSoilChip, drawSoilPuff } from './render/magic-banana.js';
import { drawHopeStar, drawHopeStarBurst, drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { jelly, label, timeBar } from './render/mini-banner.js';
import { SPEED_NOW } from './banana-speed.js';            // ความเร็วที่ผู้ใช้บันทึกจากหน้าแล็บ
import { fillFullView } from './render/cover-ext.js';
import { focusLight } from './render/focus-light.js';
import { LINES, lineLife, talking, unread } from './banana-lines.js';      // บทพูดทั้งหมด แก้คำได้จากหน้าแล็บ
import { BODY, GROUND_Y, PLAYER_X, SPEED, VIEW } from './config.js';

const TAU = Math.PI * 2, W = VIEW.W, H = VIEW.H, G = GROUND_Y;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) ** 3;

export const SHUFFLE = {
  size: 0.4,                    // ต้นสูงราว 180 บนจอ (น้องแมวสูงราว 90)
  slots: [400, 603, 806],       // ที่ยืนสามช่องบนจอตอนน้องหยุดแล้ว
  ...SPEED_NOW,                 // rate ความเร็วทั้งฉาก · swapT เฟรมต่อการสลับ (แล้วเร็วขึ้นทีละนิด) · swaps สลับกี่ครั้ง · time เวลาเลือกต้น — ดู banana-speed.js
  swapUp: 0.97,
  rest: 14,                     // พักระหว่างสลับ
  spot: 20,                     // พักเพิ่มก่อนสลับครั้งแรก รอให้รอบข้างมืดลงและตาไปจับที่ต้นกล้วยก่อน
  soft: 0.45,                   // เพลงดังแค่ไหนตั้งแต่เข้าฉากจนถึงก่อนสลับที่ (1 = ปกติ)
  star: 17,                     // รัศมีดาวตอนร่วง
};
/** หน้าของน้องตามอารมณ์ในฉาก (ชื่อตา/ปากในชุดหน้าหันข้างของโมจิ) */
export const SHUFFLE_FACE = { hurt: { eye: 'shocked', mouth: 'shocked' }, happy: { eye: 'sparkling', mouth: 'happy' }, sad: { mouth: 'sad' } };
// จังหวะช่วงเปิดเรื่อง (เฟรม)
export const SHUFFLE_T = {
  star: 18, land: 68,                       // ดาวร่วง → ลงมาลอยรอเหนือพื้น
  slow: [40, 96],                           // กล้องค่อย ๆ หยุด น้องวิ่งต่อไปหาดาวเอง
  rumble: 107, brake: [105, 119],           // ดินสั่น · น้องเบรก
  hop: 113, back: [129, 172],               // สะดุ้ง · วิ่งถอยหลังกลับมาที่เดิม
  burst: 172, open: 191, cock: 208, lunge: 230, snatch: 254, grab: 268,   // ผุด · เห็นดาว · เงื้อใบ · ยืดกางใบพุ่งไป · งุ้มใบ · คว้าได้
  pull: 304, hug: 332, gulp: 394, calm: 420,                              // ดึงกลับ · กอดแนบอก · ดาวจมเข้าตัว · คลายใบ
  never: 440, how: 466, wantBack: 486, play: 506,                         // ไม่ยอมคืน · น้องถาม · ต้นกล้วยถามกลับ · ชวนเล่นเกม
  again: 512, hop2: 530, twin: [528, 546],  // พูดชวนเล่นปุ๊บ ดินสั่นอีกรอบ → อีก 2 ต้นโผล่ (ห้ามโผล่ก่อนประโยคนี้ ผู้ใช้สั่ง 2 ม.ค. 2027)
  guess: 586, accept: 606,                  // ขึ้นมายืนครบแล้วค่อยท้าให้ทาย · น้องรับคำท้า
  ready: 618, dash: 646,
};
/** จุดที่เนื้อเรื่องรอให้อ่านประโยคก่อนหน้าจบ (ก่อนเกิดเหตุการณ์เฟรมถัดไป) — ตัวละครยังขยับเบา ๆ อยู่ ไม่ค้างแข็ง */
const WAIT = { intro: [SHUFFLE_T.grab + 6, SHUFFLE_T.hug + 13, SHUFFLE_T.gulp + 8, SHUFFLE_T.never, SHUFFLE_T.how, SHUFFLE_T.wantBack, SHUFFLE_T.play, SHUFFLE_T.guess, SHUFFLE_T.accept, SHUFFLE_T.dash], right: [50, 86, 134], wrong: [70, 122] };
/** จุดที่ใบอุ้มดาวตอนตะครุบ (พิกัดของแบบต้น) */
const HOLD = [126, 322], CHEST = [2, 408], GRAB = [-206, 356];   // GRAB = กลางอุ้งใบตอนงุ้มคว้าดาว
const T = SHUFFLE_T, RUN = SPEED.run;
const SPOT = focusLight({ x: SHUFFLE.slots[1], half: 282, top: 104, foot: G });      // แสงโฟกัสที่ต้นกล้วยสามต้น
/** ความเร็วที่ค่อย ๆ ลดจากเต็มเหลือศูนย์ในช่วง [a, b] → ระยะที่ไปได้ถึงเฟรม f */
const glide = (f, [a, b]) => { const k = clamp((f - a) / (b - a)); return RUN * (Math.min(f, a) + (b - a) * (k - k * k * k + (k ** 4) / 2)); };
const camAt = (f) => glide(f, T.slow);
/** น้องอยู่หน้าจุดวิ่งปกติกี่หน่วย: วิ่งนำกล้องไปหาดาว แล้วถอยกลับมาที่เดิม */
const aheadAt = (f) => { const d = glide(f, T.brake) - camAt(f); return f < T.back[0] ? d : d * (1 - ease(clamp((f - T.back[0]) / (T.back[1] - T.back[0])))); };
/** ระยะที่ฉากเลื่อนตั้งแต่เริ่มจนกล้องหยุดสนิท */
export const SHUFFLE_RUNIN = camAt(1e4);

function rng(seed) { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export class BananaShuffle {
  /** o: { seed, swaps, swapT, sound(name), onStar(), onEnd(ok) } */
  constructor(o = {}) {
    this.o = { ...SHUFFLE, ...o };
    this.rnd = rng(o.seed ?? 7);      // ลำดับสลับ
    this.fx = rng((o.seed ?? 7) * 31 + 5);   // อนุภาค (แยกกัน ภาพจะได้ไม่ทำให้ลำดับเปลี่ยน)
    this.f = 0; this.ph = 'intro'; this.pf = 0;          // f = นาฬิกาภาพ เดินตลอด
    this.cue = 0;                     // นาฬิกาเนื้อเรื่องช่วงเปิด หยุดรอคนอ่านได้ (WAIT)
    this.cam = 0;                     // ฉากเลื่อนมาแล้วกี่หน่วยตั้งแต่เริ่ม
    this.trees = [];
    this.star = { mode: 'none' };     // none → fall → held → in → give → fly → got
    this.bits = []; this.puffs = []; this.leaves = []; this.marks = [];
    this.hover = -1; this.choice = -1; this.ok = null;
    this.left = this.o.time * 60;     // เวลาเลือกที่เหลือ (เฟรมของเวลาจริง)
    this.late = false;                // หมดเวลาโดยไม่ได้เลือก
    this.quake = 0; this.dark = 0;
    this.focus = 0;                   // รอบข้างมืดลงแค่ไหน (0..1) ตั้งแต่เริ่มสลับจนเลือกเสร็จ
    this.volume = this.o.soft;        // ระดับเพลง (1 = ปกติ) ฉากไม่ตั้งเสียงเอง ให้คนเรียกเอาไปใช้
    this.cat = { speedK: 1, stand: false, back: false, dx: 0, mood: '', scared: 0, hop: 0 };   // dx = อยู่หน้าจุดวิ่งปกติกี่หน่วย · back = กำลังวิ่งถอยหลัง
    this.talks = [];                  // กล่องคำพูดที่ลอยอยู่ (คนละไม่เกินหนึ่งกล่อง)
    this.bulges = [];
    this.home = -1;                   // ต้นที่กอดดาวไว้
    this.plan = this.makePlan();
  }

  say(name, ...a) { this.o.sound?.(name, ...a); }
  /** ให้ who ('cat' หรือต้นกล้วย) พูดบท key (คำและเวลาอยู่ใน banana-lines.js) */
  talk(who, key) {
    const old = this.talks.filter((q) => q.who === who && q.life - q.t > 1 && LINES[q.key]); this.hush(who);      // คนเดิมพูดต่อ: กล่องเก่าหุบก่อน กล่องใหม่ค่อยเด้ง
    this.talks.push({ who, key, t: old.length ? -7 : 0, ...lineLife(key), side: this.trees.length < 2 && !(this.cue >= T.wantBack) });
  }   // side จำที่ไว้ตั้งแต่เด้งขึ้น กล่องเดิมห้ามย้ายที่กลางคัน · ตั้งแต่ถามกลับขึ้นไปอยู่เหนือยอด เผื่อที่ให้ต้นขวาโผล่
  hush(who) { for (const q of this.talks) if (!who || q.who === who) q.life = Math.min(q.life, q.t + 7); }

  /** ลำดับการสลับ: ต้นที่มีดาวต้องขยับอย่างน้อย 3 ครั้ง และไม่สลับคู่เดิมซ้ำติดกัน */
  makePlan() {
    const pairs = [[0, 1], [1, 2], [0, 2]], n = this.o.swaps;
    for (let tries = 0; ; tries++) {
      const list = []; let last = -1, at = 1, moved = 0;
      for (let i = 0; i < n; i++) {
        let k; do k = Math.floor(this.rnd() * 3); while (k === last);
        last = k; const [a, b] = pairs[k];
        if (at === a) { at = b; moved++; } else if (at === b) { at = a; moved++; }
        list.push({ a, b, front: this.rnd() < 0.5 });
      }
      if (moved >= Math.min(3, n) || tries > 40) return list;
    }
  }

  // ── ต้นกล้วย ──
  spawn(slot) {
    const t = createTree('emerge');
    Object.assign(t, { slot, x: SHUFFLE_RUNIN + this.o.slots[slot], dy: 0, k: 1, z: 0, sink: 1, bed: 0.35, rise: 0, sqv: 0, down: 0, id: this.trees.length });
    t.grow = 0;
    this.trees.push(t);
    this.spray(t.x, 16, 1.25, 0); this.dust(t.x, 5, 1);
    this.quake = Math.max(this.quake, 5);
    this.say('bananaStumpPop', 34, this.trees.length - 1);
    return t;
  }
  /** สีหน้า + เหลือบตา (−1 ซ้าย .. 1 ขวา) */
  feel(t, look, gaze = 0) { lookTree(t, look); t.gazeTo = gaze; }
  sinkTree(t, look = t.next || t.look) { if (!t.down) { t.down = 0.001; poseTree(t, 'sleep', 22, look); this.say('bananaRustle', 0.06); } }

  // ── อนุภาค ──
  spray(x, n, power = 1, dir = 0) {
    for (let i = 0; i < n; i++) {
      const r = this.fx, a = -Math.PI / 2 + (r() - 0.5) * 1.7 + dir * 0.55, v = (3 + r() * 4.6) * power;
      this.bits.push({ x: x + (r() - 0.5) * 74, y: G - 3 - r() * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 0.2 + r() ** 2 * 0.44, r: r() * TAU, vr: (r() - 0.5) * 0.4, t: 0, life: 46 + r() * 26, hop: 1 });
    }
  }
  dust(x, n, power = 1, dir = 0) {
    for (let i = 0; i < n; i++) { const r = this.fx; this.puffs.push({ x: x + (r() - 0.5) * 80, y: G - 1 - r() * 5, vx: (r() - 0.5) * 1.8 * power + dir * 1.5, vy: -0.25 - r() * 0.5, s: 0.16 + r() * 0.2, t: 0, life: 24 + r() * 18, flip: r() < 0.5 ? -1 : 1 }); }
  }
  leaf(x, y, n) {
    for (let i = 0; i < n; i++) { const r = this.fx; this.leaves.push({ x, y, vx: (r() - 0.5) * 5, vy: -1.5 - r() * 2.6, r: r() * TAU, vr: (r() - 0.5) * 0.16, t: r() * 40, life: 80 + r() * 40, s: 3.4 + r() * 3, c: r() < 0.5 ? '#B4DC2A' : '#8DBB14' }); }
  }
  soilTrail(x) { if (this.fx() < 0.55 && this.marks.length < 64) this.marks.push({ x: x + (this.fx() - 0.5) * 30, y: G + 3 + this.fx() * 9, w: 4 + this.fx() * 9, t: 0 }); }

  // ── เดินเวลา ──
  step(dt = 1) {
    // ก้าวไม่เกินครั้งละ 1 เฟรม เหตุการณ์จะได้ไม่ข้าม
    for (let left = dt; left > 1e-6; left -= 1) this.tick(Math.min(1, left));
  }
  tick(raw) {
    // เรื่องเดินช้ากว่าเวลาจริง: ค่อย ๆ ผ่อนจากความเร็ววิ่งปกติ กล้องจะได้ไม่กระตุก · จบฉากแล้วกลับเท่าเดิม
    const dt = raw * (this.ph === 'done' ? 1 : 1 - (1 - this.o.rate) * ease(clamp((this.f - 20) / 40)));
    this.f += dt; const key = this.ph === 'intro' ? 'cue' : 'pf', was = this[key];
    if (!(unread(this.talks) && WAIT[this.ph]?.some((n) => was < n && was + dt >= n))) this[key] += dt;
    const f = this.cue, at = (n) => was < n && f >= n; this.p0 = was;
    const before = this.cam + this.cat.dx, show = this.ph === 'swap' || this.ph === 'pick';
    this.focus = clamp(this.focus + (show ? raw / 34 : -raw / 30));
    if (this.ph !== 'intro') this.volume = Math.min(1, this.volume + raw / 80);
    if (this.ph === 'intro') this.intro(f, at, dt, was);
    else if (this.ph === 'swap') this.shuffle(dt);
    else if (this.ph === 'pick') { if (this.p0 < 1 && this.pf >= 1) this.say('huh'); this.innocent(); this.countdown(raw); }
    else if (this.ph === 'right') this.right(dt, raw);
    else if (this.ph === 'wrong') this.wrong(dt, raw);
    else this.cam += SPEED.run * raw;                // จบฉากแล้ววิ่งต่อ
    this.cat.speedK = (this.cam + this.cat.dx - before) / (SPEED.run * raw);     // ติดลบ = ถอยหลัง
    this.cat.stand = Math.abs(this.cat.speedK) < 0.03;
    for (const t of this.trees) this.stepOne(t, dt);
    this.quake = Math.max(0, this.quake - 0.22 * dt - this.quake * 0.05 * dt);
    for (const b of this.bits) {
      b.t += dt; b.vy += 0.36 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      if (b.y > G + 3 && b.vy > 0) { b.y = G + 3; if (b.hop > 0 && b.vy > 2) { b.vy *= -0.34; b.vx *= 0.55; b.vr *= 0.5; b.hop--; } else { b.vy = 0; b.vx = 0; b.vr = 0; } }
    }
    for (const p of this.puffs) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94 ** dt; }
    for (const l of this.leaves) { l.t += dt; l.vy = Math.min(1.1, l.vy + 0.11 * dt); l.vx *= 0.97 ** dt; l.x += (l.vx + Math.sin(l.t * 0.09) * 0.8) * dt; l.y = Math.min(G + 2, l.y + l.vy * dt); l.r += l.vr * dt; }
    for (const m of this.marks) m.t += dt;
    for (const q of this.talks) q.t += raw;      // กล่องคำพูดนับเวลาจริง
    const live = (q) => q.t < q.life;
    this.talks = this.talks.filter(talking);
    this.bits = this.bits.filter(live); this.puffs = this.puffs.filter(live); this.leaves = this.leaves.filter(live); this.marks = this.marks.filter((m) => m.t < 420);
  }
  stepOne(t, dt) {
    stepTree(t, dt);
    if (t.grow < 1) {                      // ผุดจากดิน: พุ่งขึ้นยืดตัว แล้วเด้งลงที่
      t.grow = Math.min(1, t.grow + dt / 22);
      t.sink = 1 - out(t.grow); t.fold = Math.max(0, 1 - t.grow * 1.5); t.bed = Math.min(1, 0.35 + t.grow * 1.1);
      t.sq = 0.16 * Math.sin(t.grow * Math.PI);
      if (t.grow >= 1) t.sqv = -0.05;
    } else if (t.down) {                   // มุดกลับ: ย่อตัวตั้งหลักนิดหนึ่ง แล้วหุบใบมุดหาย
      const p = t.down; t.down = Math.min(1, t.down + dt / 36);
      const k = clamp((t.down - 0.22) / 0.78);
      t.sink = k * k; t.fold = Math.max(t.fold, ease(clamp(t.down * 1.7)));
      t.sq = t.down < 0.22 ? -0.09 * Math.sin((t.down / 0.22) * Math.PI) : 0.09 * Math.sin(k * Math.PI);
      if (p < 0.4 && t.down >= 0.4) { this.spray(t.x, 13, 0.95); this.dust(t.x, 5, 1); this.quake = Math.max(this.quake, 3); this.say('bananaDrop'); }
      t.bed = 1 - 0.55 * k; t.shake *= 0.9 ** dt;
    } else {                               // สปริงยืด/แบน
      t.sqv += (-t.sq * 0.17 - t.sqv * 0.2) * dt; t.sq += t.sqv * dt;
    }
  }

  /** ดินปูดและสั่นตรงช่อง slot จนถึงเฟรม to */
  swell(slot, to) { this.bulges.push({ slot, x: SHUFFLE_RUNIN + this.o.slots[slot], from: this.cue, to, k: 0 }); }
  intro(f, at, dt, was) {
    this.cam = camAt(f);
    const main = this.trees[0], mx = SHUFFLE_RUNIN + this.o.slots[1];
    // ── ดาวร่วงลงมาลอยรอ น้องตาเป็นประกาย วิ่งไปเก็บ ──
    if (at(T.star)) { this.star = { mode: 'fall', t: 0 }; this.say('hopeStarDrop'); }
    if (at(T.star + 6)) this.talk('cat', 'seeStar');
    if (at(T.land - 14)) this.cat.mood = 'happy';
    if (this.star.mode === 'fall') this.star.t = f - T.star;
    // ── จู่ ๆ ดินสั่น: เบรก สะดุ้ง วิ่งถอยหลัง ──
    if (at(T.rumble)) { this.say('bananaStumpRumble'); this.swell(1, T.burst); }
    if (at(T.hop)) { this.say('startle'); this.hopAt = f; this.cat.mood = 'hurt'; this.talk('cat', 'quake'); }
    if (f > T.back[0] && f < T.back[1] - 6 && Math.floor(f / 6) !== Math.floor(was / 6)) { this.dust(this.cam + PLAYER_X + 32 + this.cat.dx, 1, 0.4); this.say('pat'); }
    // ── ต้นกล้วยผุดขึ้นมา ดาวกระเด็นขึ้นฟ้าไปทางน้องแมว ต้นยืดใบซ้ายออกไปตะครุบกลางอากาศ ดึงกลับมากอด ──
    if (at(T.burst)) { this.home = 0; this.spawn(1); this.star = { mode: 'toss', t: 0 }; }
    if (this.star.mode === 'toss') this.star.t = clamp((f - T.burst) / (T.grab - T.burst));
    if (at(T.open - 6)) { poseTree(main, 'idle', 22, 'spot'); main.gazeTo = -0.6; this.talk(main, 'want'); }           // เห็นดาว ตาลุกวาว
    if (at(T.cock)) { poseTree(main, 'cock', 22, 'grin'); main.gazeTo = -1; main.sqv = -0.045; this.say('bananaRustle', 0.06); }      // เงื้อใบ ย่อตัว
    if (at(T.lunge)) { poseTree(main, 'lunge', 15, 'shout'); main.sqv = 0.04; main.wind = 2; this.say('swish'); }                     // ยืดกางใบออกไป
    if (at(T.snatch)) poseTree(main, 'snatch', 17, 'shout');                                 // งุ้มใบลงตะครุบ
    if (at(T.grab)) {
      const [x, y] = treePoint(main.x, G + 2, this.o.size, ...GRAB);
      this.star = { mode: 'grip', t: 0 }; main.grip = 1; main.wind = 1; this.flash = { x, y, f0: this.f };
      main.sqv = -0.06; this.quake = 4; this.leaf(x, y - 20, 6); this.say('bananaGrabCatch'); this.feel(main, 'gloat', -0.6);
    }
    if (this.star.mode === 'grip') { this.star.t += dt; this.star.pull = clamp((f - T.pull) / (T.hug - T.pull)); }
    if (at(T.grab + 14)) this.say('bananaChuckle');
    if (at(T.grab + 6)) this.talk(main, 'got');
    if (at(T.hug + 13)) this.talk(main, 'hold');
    if (at(T.gulp + 8)) this.talk('cat', 'giveBack');
    if (at(T.never)) this.talk(main, 'never');
    // ── น้องรวบรวมความกล้าถาม ต้นกล้วยชวนเล่นเกม ──
    if (at(T.how)) { this.hush(main); this.talk('cat', 'how'); this.say('mew'); this.cat.mood = 'sad'; for (const t of this.trees) t.gazeTo = -0.9; }
    if (at(T.wantBack)) { this.talk(main, 'wantBack'); this.feel(main, 'smirk', -0.9); main.sqv = 0.03; }
    if (at(T.play)) { this.talk(main, 'play'); this.say('bananaChuckle'); this.feel(main, 'gloat', -0.6); main.sqv = 0.045; }
    if (at(T.guess)) { this.talk(main, 'guess'); for (const t of this.trees) { this.feel(t, 'grin', -0.9); t.sqv = 0.03; } this.say('bananaRustle', 0.05); this.cat.mood = ''; }
    if (at(T.accept)) { this.talk('cat', 'accept'); this.say('trill'); this.cat.mood = 'happy'; this.hopAt = f; }
    if (at(T.pull)) { poseTree(main, 'hug', T.hug - T.pull + 6, 'grin'); main.gazeTo = 0; main.sqv = 0.05; this.say('swish'); }       // ดึงดาวกลับมากอด
    if (at(T.hug)) { this.star = { mode: 'in', t: 0, from: CHEST, hide: 44 }; main.grip = 0; main.sqv = -0.075; this.quake = Math.max(this.quake, 2.4); this.leaf(main.x, G - 90, 3); this.say('bananaRustle', 0.07); }
    if (at(T.hug + 13)) this.feel(main, 'strain');                                           // ดาวดิ้น ต้องกอดแน่น ๆ
    if (at(T.gulp - 10)) this.feel(main, 'puff');
    if (at(T.calm - 4)) this.feel(main, 'gloat');
    for (const n of [T.hug + 18, T.hug + 34]) if (at(n)) { main.sqv = 0.05; this.quake = Math.max(this.quake, 1.6); this.say('bananaRustle', 0.05); this.leaf(main.x, G - 60, 2); }      // ดาวดิ้นอยู่ใต้ใบ
    if (this.star.mode === 'in') {
      this.star.t += dt;
      main.glow = f < T.gulp ? clamp((this.star.t - 46) / 12) : Math.max(0, main.glow - 0.05 * dt);
      if (f >= T.calm + 12) { this.star.mode = 'hidden'; main.glow = 0; }
    }
    if (at(T.gulp)) { main.sqv = 0.07; this.say('nom'); }
    if (at(T.calm)) poseTree(main, 'idle', 24, 'gloat');       // คลายใบ หัวเราะสะใจ
    if (at(T.never + 4)) this.feel(main, 'smirk', -0.8);
    if (at(T.twin[0] + 6)) main.gazeTo = -1;
    if (at(T.twin[1] + 6)) main.gazeTo = 1;
    // ── พูด "งั้นก็เล่นเกมซะ!" แล้วดินสั่นอีกรอบ อีก 2 ต้นโผล่ ──
    if (at(T.again)) { this.say('bananaStumpRumble'); this.swell(0, T.twin[0]); this.swell(2, T.twin[1]); }
    if (at(T.twin[0])) this.spawn(0);
    if (at(T.twin[1])) this.spawn(2);
    if (at(T.hop2)) { this.say('startle'); this.hopAt = f; this.cat.mood = 'hurt'; }
    for (const [i, n] of T.twin.entries()) if (at(n + 18)) { const t = this.trees[i + 1]; poseTree(t, 'idle', 20, 'grin'); t.gazeTo = i ? -0.8 : 0.8; }
    for (const b of this.bulges) {
      b.k = clamp((f - b.from) / (b.to - b.from));
      if (Math.floor(f / 5) !== Math.floor(was / 5)) this.spray(b.x, 1 + Math.floor(b.k * 2), 0.32 + b.k * 0.38);
      this.quake = Math.max(this.quake, 1.8 + b.k * 2.2);
    }
    this.bulges = this.bulges.filter((b) => f < b.to);
    this.cat.dx = aheadAt(f);
    this.cat.back = f > T.back[0] && f < T.back[1];
    this.cat.hop = this.hopAt != null && f - this.hopAt < 17 ? Math.sin(((f - this.hopAt) / 17) * Math.PI) * 18 : 0;
    this.cat.scared = Math.max(clamp((f - T.hop) / 6) * clamp((T.how - f) / 16), clamp((f - T.hop2) / 6) * clamp((T.guess - f) / 16));
    if (at(T.ready)) for (const t of this.trees) { t.t = 0; poseTree(t, 'hug', 24, 'smirk'); t.gazeTo = 0; t.sqv = -0.04; }      // ตั้งแต่ตรงนี้ สามต้นทำหน้าเหมือนกัน แยกจากหน้าไม่ออก
    if (f >= T.dash) this.go('swap');
  }

  go(ph) {
    this.ph = ph; this.pf = 0;
    if (ph === 'swap') { this.si = 0; this.sf = 0; this.cat.mood = ''; this.cat.scared = 0; this.cat.hop = 0; this.lead(); this.talk('cat', 'watch'); }
    if (ph === 'right' || ph === 'wrong') this.hush();
  }
  bySlot(s) { return this.trees.find((t) => t.slot === s); }
  /** ตั้งท่าพุ่งของคู่ถัดไป (เอนไปทางที่จะวิ่ง) ต้นที่ไม่ได้สลับกอดตัวรออยู่ */
  lead() {
    const s = this.plan[this.si]; if (!s) return;
    s.L = this.bySlot(s.a); s.R = this.bySlot(s.b); s.dur = this.o.swapT * this.o.swapUp ** this.si * (s.b - s.a === 2 ? 1.22 : 1);
    for (const t of this.trees) {
      const want = t === s.L ? 'dash' : t === s.R ? 'dashL' : 'hug';
      const look = want === 'hug' ? 'smirk' : 'huff';
      if (t.name !== want) poseTree(t, want, this.o.rest + 6, look); else lookTree(t, look);
      t.gazeTo = want === 'dash' ? 0.8 : want === 'dashL' ? -0.8 : Math.sign((s.a + s.b) / 2 - t.slot) * 0.9;
    }
  }
  shuffle(dt) {
    const s = this.plan[this.si], rest = this.o.rest + (this.si ? 0 : this.o.spot);
    this.sf += dt;
    if (s) {
      const k = clamp((this.sf - rest) / s.dur), e = ease(k), arc = Math.sin(k * Math.PI);
      const xa = SHUFFLE_RUNIN + this.o.slots[s.a], xb = SHUFFLE_RUNIN + this.o.slots[s.b];
      if (this.sf - dt < rest && this.sf >= rest) {
        for (const t of this.trees) t.z = t === s.L || t === s.R ? ((t === s.L) === s.front ? 2 : 1) : 0;      // ใครบังใครตอนสวนกัน (ต้นที่ยืนรออยู่หลังสุด)
        this.say('swish'); this.say('bananaRustle', 0.05); }
      for (const [t, from, to] of [[s.L, xa, xb], [s.R, xb, xa]]) {     // สวนกันบนแนวพื้นเดียวกัน ขนาดเท่าเดิม ไม่อ้อมหน้าหลัง (ผู้ใช้สั่ง 30 ธ.ค.)
        t.x = from + (to - from) * e;
        const dir = Math.sign(to - from), v = arc;
        t.sway = dir * 0.1 * Math.sin(k * TAU * 0.98);       // เอนตอนออกตัว ไถตอนเบรก
        t.dy = -Math.abs(Math.sin(k * Math.PI * 4)) * 5 * v; // วิ่งดึ๋ง ๆ
        t.wind = 1 + 2.4 * v;
        if (k > 0.04 && k < 0.95) {
          t.kick = (t.kick || 0) + dt;
          if (t.kick > 2.2) { t.kick = 0; this.spray(t.x - dir * 22, 2, 0.62, -dir); if (this.fx() < 0.6) this.dust(t.x - dir * 34, 1, 0.6, -dir * 0.5); this.soilTrail(t.x); }
        }
      }
      this.quake = Math.max(this.quake, arc * 0.9);
      if (k >= 1) {
        s.L.slot = s.b; s.R.slot = s.a;
        for (const t of [s.L, s.R]) { t.dy = 0; t.sway = 0; t.wind = 1; t.sqv = -0.045; this.spray(t.x, 4, 0.5); this.dust(t.x, 2, 0.8); }
        this.say('thump');
        this.si++; this.sf = 0; this.lead();
      }
    } else {
      if (this.sf - dt < 6 && this.sf >= 6) for (const t of this.trees) { t.t = 0; poseTree(t, 'idle', 24, 'whistle'); t.gazeTo = 0; t.sqv = 0.05; }
      if (this.sf >= 36) this.go('pick');
    }
  }

  /** รอให้เลือก: ทำไม่รู้ไม่ชี้ ผิวปาก เหลือบซ้ายขวา แอบยิ้ม · วนตามช่องที่ยืน ไม่ใช่ตามต้นที่มีดาว จึงไม่บอกใบ้ */
  innocent() {
    for (const t of this.trees) {
      const q = (this.pf + t.slot * 46) % 300;
      this.feel(t, this.hover === t.slot ? 'shock' : q < 130 ? 'whistle' : q < 200 ? 'smirk' : q < 250 ? 'mean' : 'whistle', q < 70 ? -0.9 : q < 130 ? 0.9 : q < 200 ? (t.slot < 1 ? -0.8 : 0.4) : 0);
    }
  }

  /** นับถอยหลังระหว่างรอให้เลือก (เริ่มเมื่อป้ายขึ้นครบแล้ว) · หมดเวลา = ยึดดาวไปเลย */
  countdown(raw) {
    if (this.pf < 14) return;
    const was = Math.ceil(this.left / 60); this.left = Math.max(0, this.left - raw);
    const s = Math.ceil(this.left / 60); if (s !== was && s < 5 && s > 0) this.say('pat');
    if (this.left > 0) return;
    this.late = true; this.ok = false; this.hover = -1; this.pick = this.trees.find((t) => t.id !== this.home); this.go('wrong');
  }

  /** ต้นที่จุดนี้บนจอ (−1 = ไม่โดนต้นไหน) */
  hit(sx, sy) {
    if (this.ph !== 'pick' || sy < 96) return -1;
    const s = this.o.slots.findIndex((x) => Math.abs(sx - x) < 100);
    return s;
  }
  /** เลือกต้นที่ช่อง slot (0 ซ้าย · 1 กลาง · 2 ขวา) — ได้ครั้งเดียว */
  choose(slot) {
    if (this.ph !== 'pick' || slot < 0 || slot > 2) return false;
    this.pick = this.bySlot(slot); this.choice = slot; this.ok = this.pick.id === this.home;
    this.say('bubblePop'); this.pick.sqv = -0.07; this.feel(this.pick, 'shock');
    for (const t of this.trees) if (t !== this.pick) this.feel(t, 'mean', Math.sign(this.pick.slot - t.slot));
    this.go(this.ok ? 'right' : 'wrong');
    return true;
  }
  /** น้องในพิกัดโลกสำหรับกอหญ้าบนพื้น (weekly-grass.js) · ความเร็วติดลบ = วิ่งถอยหลัง · down = เท้าแตะพื้นอยู่ · near = กอหน้าเท้าน้องชัดแค่ไหน (จางไปตอนรอบข้างมืด ไม่ให้สว่างกว่าพื้น) */
  grassCat(cam, down = true) { return { x: cam + PLAYER_X + this.cat.dx, foot: down && this.cat.hop < 3, speed: this.cat.speedK * SPEED.run, near: 1 - ease(this.focus) }; }
  /** จุดที่น้องแมวรับดาว */
  catAt() { return [this.cam + PLAYER_X + this.cat.dx + 24, G - 62]; }
  runOn(from, raw) {
    const k = clamp((this.pf - from) / 34);
    this.cam += ease(k) * SPEED.run * raw;
    if (k >= 1 && this.ph !== 'done') { this.done = true; }
  }

  right(dt, raw) {
    const f = this.pf, at = (n) => this.p0 < n && f >= n, t = this.pick;
    if (at(4)) this.talk(t, 'caught');
    if (at(50)) this.talk(t, 'fine');
    if (at(134)) this.talk('cat', 'yay');
    if (at(14)) { poseTree(t, 'give', 26); this.say('bananaRustle', 0.07); }
    if (f < 50) t.glow = Math.sin(clamp(f / 40) * Math.PI) * 0.9;
    if (at(28)) { this.star = { mode: 'give', t: 0 }; this.say('jingle'); }
    if (this.star.mode === 'give') this.star.t += dt;
    if (at(86)) {
      const [x, y] = this.starOnLeaf(t);
      this.star = { mode: 'fly', t: 0, x, y }; t.sqv = 0.05; this.say('swish'); this.cat.mood = 'happy';
    }
    if (this.star.mode === 'fly') {
      this.star.t += dt / 42;
      if (this.star.t >= 1) {
        const [x, y] = this.catAt(); this.star = { mode: 'got' }; this.flash = { x, y, f0: this.f };
        this.say('hopeStar', 2); this.o.onStar?.(); this.popAt = this.f; this.hush(t);      // ป้ายได้ดาวขึ้นแล้ว กล่องของต้นกล้วยหลบให้
      }
    }
    if (at(88)) { this.feel(t, 'sob', -1); for (const q of this.trees) if (q !== t) this.feel(q, 'shock', Math.sign(t.slot - q.slot)); }     // เสียดายดาว
    if (at(128)) this.hopAt = this.f;
    this.cat.hop = this.star.mode === 'got' && this.f - this.hopAt < 22 ? Math.sin(clamp((this.f - this.hopAt) / 22) * Math.PI) * 13 : 0;
    const rest = this.trees.filter((q) => q !== t);
    if (at(138)) this.sinkTree(rest[0], 'strain');
    if (at(150)) this.sinkTree(rest[1], 'strain');
    if (at(162)) this.sinkTree(t);                    // ยอมให้แบบหน้าบึ้ง ๆ แล้วมุดลงไป
    if (f >= 186) this.runOn(186, raw);
    if (this.done && this.ph === 'right') this.finish();
  }
  /** ต้นที่ถูกเลือกผิดโกรธ สั่นแรงขึ้นเรื่อย ๆ */
  angry(t, f, at, dt) {
    if (at(12)) { this.talk(t, 'notMe'); poseTree(t, 'angry', 20); this.say('bananaRoar'); this.cat.mood = 'hurt'; }
    if (f > 9 && !t.down) {
      t.shake = 7.5 * ease(clamp((f - 9) / 50)) + 1.2;
      this.quake = Math.max(this.quake, 0.6 + 2 * clamp((f - 9) / 50));
      if (Math.floor(f / 6) !== Math.floor((f - dt) / 6)) this.spray(t.x, 2, 0.45);
    }
    this.dark = f < 116 ? clamp(f / 26) : clamp(1 - (f - 116) / 32);
    this.cat.scared = clamp((f - 10) / 10) * clamp((160 - f) / 20);
  }
  wrong(dt, raw) {
    const f = this.pf, at = (n) => this.p0 < n && f >= n, t = this.pick, h = this.trees[this.home];
    if (this.late) {                            // ไม่ได้เลือก: ทั้งสามต้นหัวเราะเยาะ ไม่มีต้นไหนโกรธ
      if (at(6)) { for (const q of this.trees) { this.feel(q, 'gloat', -0.6); q.sqv = 0.045; } this.say('bananaChuckle'); this.cat.mood = 'hurt'; }
    } else this.angry(t, f, at, dt);
    if (at(74)) this.talk(h, 'here');
    if (at(130)) this.talk('cat', 'sad');
    if (at(70)) { poseTree(h, 'catch', 20, 'taunt'); h.gazeTo = 0; const o = this.trees.find((q) => q !== t && q !== h); this.feel(o, 'gloat'); this.star = { mode: 'peek', t: 0 }; this.say('bananaChuckle'); }     // ต้นตัวจริงแลบดาวให้ดูแวบหนึ่ง
    if (this.star.mode === 'peek') this.star.t += dt;
    if (at(122)) { this.sinkTree(t, 'mean'); this.cat.mood = 'sad'; }
    if (at(132)) { poseTree(h, 'hug', 22, 'gloat'); this.star = { mode: 'in', t: 0 }; }
    if (this.star.mode === 'in') this.star.t += dt;
    if (at(142)) { const o = this.trees.find((q) => q !== t && q !== h); if (o) this.sinkTree(o); }
    if (at(160)) this.sinkTree(h);
    if (at(176)) { this.star = { mode: 'gone' }; this.popAt = this.f; }
    if (f >= 188) this.runOn(188, raw);
    if (this.done && this.ph === 'wrong') this.finish();
  }
  /** ป้ายผลยังโชว์อยู่ */
  get popping() { return this.popAt != null && this.f - this.popAt < 96; }
  finish() { this.ph = 'done'; this.cat.mood = ''; this.cat.scared = 0; this.cat.hop = 0; this.o.onEnd?.(this.ok); }

  starOnLeaf(t) { return treePoint(t.x, G, this.o.size, ...leafPoint(t, -1, 0.66, 44)); }

  // ═════════ วาด ═════════
  /** ดาวที่อยู่กับต้น (พิกัดของแบบ) */
  starIn(t) {
    if (t.id !== this.home) return null;
    const st = this.star, time = this.f / 60;
    return (c, layer) => {
      if (layer === 'behind' && (st.mode === 'held' || st.mode === 'peek')) {
        const pop = st.mode === 'peek' ? out(clamp((st.t - 10) / 14)) : 1 + 0.2 * Math.max(0, 1 - st.t / 10);
        if (pop > 0.02) { c.save(); c.translate(...HOLD); c.rotate(0.12); c.scale(pop, pop); glint(c, time); c.restore(); }
      } else if (layer === 'behind' && st.mode === 'grip') {
        // อยู่ในอุ้งใบ: เข้าที่กลางอุ้ง ดิ้นนิด ๆ แล้วโดนดึงเข้าหาอก
        const [x, y, r] = this.gripAt(t);
        c.save(); c.translate(x, y); c.rotate(r); glint(c, time); c.restore();
      } else if (layer === 'behind' && st.mode === 'in') {
        const [hx, hy] = st.from || HOLD, e = ease(clamp(st.t / 17)), z = 1 - 0.15 * e - 0.85 * ease(clamp((st.t - (st.hide || 19)) / 10)); if (z <= 0.02) return;      // ดึงดาวมาแนบอก → ใบโอบปิด → ดาวหายเข้าตัว
        c.save(); c.translate(hx + (CHEST[0] - hx) * e, hy + (CHEST[1] - hy) * e); c.rotate(0.12 + e * 2); c.scale(z, z); glint(c, time); c.restore();
      } else if (layer === 'front' && st.mode === 'in' && st.hide) {
        // แสงดาวลอดออกมาจากใต้ใบที่คลุมไว้
        const a = clamp((st.t - 4) / 8) * clamp((st.hide + 8 - st.t) / 10) * (0.75 + 0.25 * Math.sin(this.f * 0.35)); if (a <= 0) return;
        c.save(); c.translate(...CHEST); c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(0, 0, 4, 0, 0, 84); g.addColorStop(0, `rgba(255,226,120,${0.55 * a})`); g.addColorStop(0.5, `rgba(255,196,70,${0.2 * a})`); g.addColorStop(1, 'rgba(255,190,60,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.fill();
        for (let i = 0; i < 6; i++) {      // ลำแสงเรียว ๆ พุ่งออกสองข้าง (เว้นตรงกลางไว้ ไม่บังหน้า)
          const r = -Math.PI / 2 + (i < 3 ? -1 : 1) * (0.86 + (i % 3) * 0.32) + Math.sin(this.f * 0.06 + i) * 0.07, l = 122 + 34 * Math.sin(this.f * 0.16 + i * 2.1);
          c.save(); c.rotate(r); const q = c.createLinearGradient(50, 0, l + 20, 0); q.addColorStop(0, `rgba(255,240,170,${0.5 * a})`); q.addColorStop(1, 'rgba(255,230,130,0)');
          c.fillStyle = q; c.beginPath(); c.moveTo(50, -3); c.lineTo(l + 20, -11); c.lineTo(l + 20, 11); c.lineTo(50, 3); c.fill(); c.restore();
        }
        c.restore();
      } else if (layer === 'front' && st.mode === 'give') {
        const k = clamp(st.t / 22), e = 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
        c.save(); const [lx, ly] = leafPoint(t, -1, 0.66, 44), q = ease(clamp(st.t / 22)); c.translate(-20 + (lx + 20) * q, 360 + (ly - 360) * q); c.scale(e, e); glint(c, time); c.restore();
      }
    };
  }

  /** ดาวในอุ้งใบ [x, y, เอียง] (พิกัดของแบบ): เข้าที่กลางอุ้ง ดิ้นนิด ๆ แล้วโดนดึงเข้าหาอก */
  gripAt(t) {
    const st = this.star, [px, py] = palmPoint(t), a = 1 - ease(clamp(st.t / 9)), e = ease(st.pull || 0), w = clamp(st.t / 9) * (1 - e);
    const x = px + (GRAB[0] - px) * a + Math.sin(st.t * 0.55) * 3.4 * w, y = py + (GRAB[1] - py) * a + Math.cos(st.t * 0.7) * 2.4 * w;
    return [x + (CHEST[0] - x) * e, y + (CHEST[1] - y) * e, Math.sin(st.t * 0.4) * 0.14 * w + 0.12 * e];
  }
  /** จุดที่ดาวลอยตอนกระเด็นขึ้นฟ้า [x, y, รัศมี] */
  tossAt() {
    const k = this.star.t, x = SHUFFLE_RUNIN + this.o.slots[1] + 36, s = this.o.size;
    return [x + (GRAB[0] * s - 36) * (1 - (1 - k) ** 2) - 52 * Math.sin(Math.PI * k), G - 46 + (48 + (GRAB[1] - 468) * s) * k - Math.sin(Math.PI * k ** 1.2) * 190, this.o.star * (1 + 0.35 * clamp(k * 5) * clamp((1 - k) * 8))];
  }
  /** แสงรอบดาวตอนอยู่กับต้นกล้วย: วาดหลังต้น เส้นขอบใบจะได้คมไม่โดนแสงกลบ */
  aura(c, time) {
    const st = this.star, h = this.trees[this.home]; if (!h) return;
    let p = null;
    if (st.mode === 'toss') p = this.tossAt();
    else if (st.mode === 'grip') { const [x, y] = this.gripAt(h); p = [...treePoint(h.x, G + 2, this.o.size, x, y), 17.6]; }
    else if (st.mode === 'peek') p = [...treePoint(h.x, G + 2, this.o.size, ...HOLD), 17.6 * out(clamp((st.t - 10) / 14))];
    else if (st.mode === 'give') p = [...this.starOnLeaf(h), 17.6 * clamp(st.t / 22)];
    if (p && p[2] > 0.5) { c.globalAlpha = st.mode === 'toss' ? 1 : 0.85; drawHopeStar(c, p[0], p[1], p[2], time, { bob: false, seed: st.mode === 'toss' ? st.t * 3 : 0 }); c.globalAlpha = 1; }
  }

  /** ต้นกล้วย ดิน และดาว (วาดก่อนตัวน้องแมว) · cam = ตำแหน่งกล้องนับจากจุดเริ่มฉาก */
  draw(ctx, cam = this.cam) {
    const c = ctx, s = this.o.size;
    if ((this.warm ??= 0) < 6) warmTree(c, s, this.warm++);
    c.save(); c.translate(-cam, 0);
    // รอยดินที่ถูกไถ
    for (const m of this.marks) {
      c.globalAlpha = 0.42 * clamp((420 - m.t) / 160) * clamp(m.t / 6);
      c.fillStyle = '#9A6A2C'; c.beginPath(); c.ellipse(m.x, m.y, m.w, m.w * 0.24, 0, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
    if (this.focus > 0) { c.save(); c.translate(cam, 0); SPOT.back(c, ease(this.focus)); c.restore(); }      // ฉากหลังกับพื้นมืด ต้นกล้วยที่วาดต่อจากนี้สว่างเต็มสี
    for (const b of this.bulges) {
      const t = createBulge();
      t.bed = 0.25 + b.k * 0.75; t.shake = 2 + b.k * 5; t.t = this.f + b.slot * 7; t.sink = 1;
      drawMagicBanana(c, b.x, G + 2, s, t);
    }
    this.aura(c, this.f / 60);
    const line = [...this.trees].sort((a, b) => a.z - b.z);
    for (const t of line) {
      if (t.down >= 1 && t.bed < 0.05) continue;
      const y = G + 2, k = s;
      // เงาบนหญ้า
      c.fillStyle = 'rgba(58,92,16,.2)'; c.beginPath(); c.ellipse(t.x, y + 3, 168 * k * (0.5 + 0.5 * t.bed), 7, 0, 0, TAU); c.fill();
      if (this.ph === 'pick') this.halo(c, t);
      if (this.o.peek && t.id === this.home) { c.strokeStyle = '#FF5FA2'; c.lineWidth = 3; c.setLineDash([7, 6]); c.beginPath(); c.ellipse(t.x, y - 88, 92, 100, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
      c.save(); c.translate(0, t.dy);
      drawMagicBanana(c, t.x, y, k, t, { star: this.starIn(t) });
      c.restore();
    }
    for (const p of this.puffs) { const q = p.t / p.life; drawSoilPuff(c, p.x, p.y, p.s * (0.55 + 0.8 * out(q)), (1 - q) ** 1.3 * 0.9, p.flip); }
    for (const b of this.bits) { c.globalAlpha = clamp((b.life - b.t) / 14); drawSoilChip(c, b.x, b.y, b.s, b.r); }
    for (const l of this.leaves) {
      c.globalAlpha = clamp((l.life - l.t) / 24);
      c.save(); c.translate(l.x, l.y); c.rotate(l.r + Math.sin(l.t * 0.09) * 0.7); c.fillStyle = l.c;
      c.beginPath(); c.moveTo(-l.s * 1.7, 0); c.quadraticCurveTo(0, -l.s, l.s * 1.7, 0); c.quadraticCurveTo(0, l.s, -l.s * 1.7, 0); c.fill(); c.restore();
    }
    c.globalAlpha = 1;
    const time = this.f / 60, st = this.star, mx = SHUFFLE_RUNIN + this.o.slots[1] + 36;
    if (st.mode === 'fall') {
      const j = this.cue > T.rumble ? Math.sin(this.f * 1.7) * 2.2 : 0;        // ดินสั่น ดาวสั่นตาม
      drawHopeStarFall(c, mx + j, G - 46, (st.t * HOPE_FALL.T) / (T.land - T.star), time, 3, this.o.star);
    } else if (st.mode === 'toss') {
      const [x, y, r] = this.tossAt(); drawHopeStar(c, x, y, r, time, { bob: false, seed: st.t * 3, fx: false });
    }
    if (this.flash) {
      const k = (this.f - this.flash.f0) / 26;
      if (k < 1) drawHopeStarBurst(c, this.flash.x, this.flash.y, k, 18);
    }
    c.restore();
  }

  /** ดาวที่ลอยไปหาน้อง + ความมืดขอบจอ + ป้ายให้เลือก (วาดหลังตัวน้องแมว) */
  drawFront(ctx, cam = this.cam) {
    const c = ctx, st = this.star, time = this.f / 60;
    if (this.focus > 0) SPOT.front(c, ease(this.focus));
    if (st.mode === 'fly') {
      const [tx, ty] = this.catAt(), k = clamp(st.t), e = ease(k);
      const pos = (q) => [st.x + (tx - st.x) * q - cam, st.y + (ty - st.y) * q - Math.sin(q * Math.PI) * 74];
      for (let i = 7; i >= 1; i--) { const q = ease(clamp(k - i * 0.035)), [x, y] = pos(q); c.globalAlpha = 0.32 * (1 - i / 8); c.fillStyle = i % 2 ? '#FFE48A' : '#FFC6E4'; c.beginPath(); c.arc(x, y, 9 * (1 - i / 9), 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      const [x, y] = pos(e); drawHopeStar(c, x, y, 17.6 * (1 - 0.25 * e), time, { bob: false });
    }
    if (this.dark > 0.01) {
      const g = c.createRadialGradient(W / 2, H * 0.52, 130, W / 2, H * 0.52, 560);
      g.addColorStop(0, 'rgba(46,18,66,0)'); g.addColorStop(1, `rgba(46,18,66,${0.62 * this.dark})`);
      c.fillStyle = g; fillFullView(c, W, H);
    }
    for (const q of this.talks) this.drawTalk(c, q, cam);
    const was = (this.ph === 'right' || this.ph === 'wrong') && this.pf < 12;
    if (this.ph === 'pick' || was) this.drawTime(c, was ? 1 - this.pf / 12 : clamp(this.pf / 14));
    if (this.ph === 'pick') this.drawPick(c);
    if (this.late && this.ph === 'wrong' && this.pf < 70) this.banner(c, 'หมดเวลาแล้ว!', 102, clamp(this.pf / 7) * clamp((70 - this.pf) / 8), 'plum');
    if (this.popAt != null) {
      const k = (this.f - this.popAt) / 96;
      if (k < 1) this.banner(c, this.ok ? 'ได้ดาวแห่งความหวัง +1' : 'ต้นกล้วยยึดดาวไปแล้ว…', 102 - 8 * out(clamp(k * 5)), clamp(k * 9) * clamp((1 - k) * 5), this.ok ? 'gold' : 'plum');
    }
  }
  /** กล่องคำพูด: น้องแมว = เหนือหัว · ต้นกล้วยยืนต้นเดียว = ข้างขวา หางชี้หน้า · ยืนหลายต้น = เหนือยอดต้นที่พูด */
  drawTalk(c, q, cam) {
    const text = LINES[q.key]; if (!text) return;      // เว้นว่าง = ไม่พูดประโยคนี้
    const a = clamp(q.t / 11), z = clamp((q.life - q.t) / 7), k = (1 + 2.7 * (a - 1) ** 3 + 1.7 * (a - 1) ** 2) * ease(z), w = cloudWidth(c, text) / 2 + 12;
    let x, y, tx, ty;
    if (q.who === 'cat') { tx = PLAYER_X + BODY.standW / 2 + this.cat.dx + (this.cam - cam) - 12; ty = G - 104 - this.cat.hop; x = tx - 6; y = ty - 60; }
    else {
      const t = q.who, [fx, fy, top] = facePoint(t), at = (px, py) => treePoint(t.x - cam, G + 2, this.o.size, px, py);
      if (q.side) { [tx, ty] = at(fx + 58, fy); x = tx + 34 + w; y = ty - 78; } else { [tx, ty] = at(fx + 4, top - 176); x = tx + 10; y = ty - 52; }
    }
    drawCloudTalk(c, { text, x: clamp(x, w + 12, W - w - 12), y: Math.max(48, y), tx, ty, k, tone: q.who === 'cat' ? 'cat' : 'tree', t: this.f });
  }
  halo(c, t) {
    const on = this.hover === t.slot, p = 0.5 + 0.5 * Math.sin(this.f * 0.08 + t.slot * 0.9), a = (on ? 0.78 : 0.34 + 0.12 * p) * clamp(this.pf / 16);
    c.save(); c.translate(t.x, G - 92); c.scale(1, 1.08);
    const g = c.createRadialGradient(0, 0, 30, 0, 0, 112);
    g.addColorStop(0, `rgba(255,250,200,${a})`); g.addColorStop(0.6, `rgba(255,240,160,${a * 0.45})`); g.addColorStop(1, 'rgba(255,236,150,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 112, 0, TAU); c.fill(); c.restore();
  }
  /** แถบนับถอยหลังเหนือป้ายคำถาม (หน้าตาเดียวกับด่าน 4) */
  drawTime(c, a) { c.save(); c.globalAlpha *= a; c.translate(this.o.slots[1], 46 - 16 * (1 - ease(a))); timeBar(c, this.left, this.o.time * 60, this.ok === true); c.restore(); }
  drawPick(c) {
    const k = clamp(this.pf / 14), e = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
    this.banner(c, 'ดาวอยู่กับต้นไหนนะ?', 102, clamp(k * 2), 'plum', e);
    for (let i = 0; i < 3; i++) {
      const kk = clamp((this.pf - 6 - i * 4) / 12); if (kk <= 0) continue;
      const s = 1 + 2.7 * (kk - 1) ** 3 + 1.7 * (kk - 1) ** 2;
      c.save(); c.translate(this.o.slots[i], 370); c.scale(s, s);
      jelly(c, 100, 46, this.hover === i ? 'mintOn' : 'mint');
      c.translate(0, 3); label(c, 'ต้นนี้!', 17, '#FFFFFF', 'rgba(16,104,84,.55)'); c.restore();   // เผื่อที่ให้สระ/วรรณยุกต์ซ้อนสองชั้น
    }
  }
  banner(c, text, y, a, tone, s = 1) {
    c.save(); c.globalAlpha *= a; c.translate((this.o.slots[0] + this.o.slots[2]) / 2, y); c.scale(s, s);
    c.font = '700 22px Mali, Mitr, sans-serif';
    jelly(c, c.measureText(text).width + 54, 42, tone);
    label(c, text, 22, '#FFFFFF', tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore();
  }
}
/** ดาวในมือต้นกล้วย: ตัวดาว + ประกายเล็ก (แสงฟุ้งอยู่ใน aura) */
function glint(c, time) {
  drawHopeStar(c, 0, 0, 44, time, { bob: false, fx: false });
  for (let i = 0; i < 3; i++) {
    const a = time * 1.8 + (i / 3) * TAU, z = 9 * (0.4 + 0.6 * Math.max(0, Math.sin(time * 4 + i * 2)));
    c.save(); c.translate(Math.cos(a) * 60, Math.sin(a) * 34 - 4); c.fillStyle = i === 1 ? '#FFC6E4' : '#FFFFFF';
    c.beginPath(); c.moveTo(0, -z); c.quadraticCurveTo(0, 0, z, 0); c.quadraticCurveTo(0, 0, 0, z); c.quadraticCurveTo(0, 0, -z, 0); c.quadraticCurveTo(0, 0, 0, -z); c.fill(); c.restore();
  }
}
let BULGE = null;
const createBulge = () => (BULGE ||= createTree('emerge'));
