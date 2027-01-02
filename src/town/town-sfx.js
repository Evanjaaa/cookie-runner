// src/town/town-sfx.js
// ─────────────────────────────────────────────────────────────
// เสียงเอฟเฟกต์ของเมือง/สวน (ผู้ใช้ 31 ต.ค.) — ต่อยอดจาก GameSfx (meow-audio.js ไฟล์ของผู้ใช้ ไม่แก้ไฟล์นั้น)
// สร้างสดด้วย Web Audio ทั้งหมด (ไม่มีไฟล์เสียง) · ไหลช่องเอฟเฟกต์ของเมืองชุดเดียวกัน
//   mushroom  เห็ดนุ่ม "บุ๋ง~" ต่ำ เด้งสั่นแบบเยลลี่
//   tulip     ทิวลิป "ปุ๊ง!" สูงใส + กริ๊งระยิบ
//   trampoline สปริง "ด๊องง~" เสียงสั่นไต่ขึ้น
//   swing     ชิงช้า: whoosh ลมตามแรงแกว่ง · squeak เอี๊ยดเบา ๆ ตอนสุดทาง
//   box       กล่องกระดาษ "กรอบแกรบ" · sit นั่งเบาะ "ปุ๊บ" นุ่ม
//   shutter   กล้อง "แชะ!" · tick นับถอยหลัง · warp ประตูวาประยิบ
//   splash    ลงเรือ "จ๋อม" · paddle พายเรือ "ซู่" เบา ๆ · bell ระฆังเรือแวะท่า · boop ชนลูกไหมพรม
//   waterSplash น้องกระโดดลงน้ำในอ่างน้ำพุ "จ๋อม!" + หยดน้ำกระเซ็น · waterStep เดินลุยน้ำ "แจ๋บ" เบา ๆ
//   critterSplash สัตว์ในแม่น้ำ (กบ ปลา เป็ด เต่า) โดนน้ำ "ติ๋ง / จุ๋ม / จ๋อม!" ตามแรง · ดังตามระยะ
//   step      ก้าวเท้าตอนเดิน/วิ่งบนพื้น "ตึ๊บ" นุ่ม ๆ (สลับซ้ายขวา)
//   pick      เก็บดอกไม้ "ปิ๊ง~" ระฆังแก้วไต่ขึ้น (ดอกสีรุ้งหายาก = ยาวขึ้น วิบวับกว่า)
//   bot* dish wipe  หุ่นยนต์แมวเสิร์ฟอาหารในลานอาหาร (ร้อง กลิ้งล้อ วาง/เก็บจาน เช็ดโต๊ะ)
//   fountain  เสียงน้ำพุต่อเนื่อง (เรียกทุกเฟรมด้วยความดัง 0..1 ตามระยะ) + หยดน้ำ "ติ๋ง" สุ่ม ๆ
// ─────────────────────────────────────────────────────────────
import { GameSfx } from './meow-audio.js';

export class TownSfx extends GameSfx {
  // เรียกได้ทุกเมธอดที่ไม่ขึ้นต้นด้วย _ (เสียงเดิมของ GameSfx + เสียงใหม่ข้างล่าง)
  play(name, ...args) {
    if (name && name[0] !== '_' && typeof this[name] === 'function' && name !== 'play' && name !== 'setVolume') this[name](...args);
  }

  /** เห็ด: ต่ำนุ่ม ระดับเสียงตกแล้วสั่นขึ้นลงเหมือนเยลลี่ · v = แรงตก */
  mushroom(v = 8) {
    const t = this._now(), k = Math.min(1, 0.45 + v / 16), f = this._vary(260);
    const o = this.ctx.createOscillator(), lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.4, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.62, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(f * 0.8, t + 0.45);
    lfo.frequency.setValueAtTime(14, t);
    lfo.frequency.linearRampToValueAtTime(6, t + 0.45);
    lg.gain.setValueAtTime(f * 0.12, t);
    lg.gain.exponentialRampToValueAtTime(1, t + 0.45);
    lfo.connect(lg).connect(o.frequency);
    o.connect(this._env(t, 0.01, 0.48, 0.55 * k));
    [o, lfo].forEach((n) => { n.start(t); n.stop(t + 0.5); });
    this._noiseHit(t, 0.06, 'lowpass', 420, 0.22 * k);   // "ปุ" ตอนเท้าแตะหมวกเห็ด
  }

  /** ทิวลิป: เด้งสูงใส "ปุ๊ง" + กริ๊งระยิบสองโน้ต (คนละอารมณ์กับเห็ด) */
  tulip(v = 8) {
    const t = this._now(), k = Math.min(1, 0.45 + v / 16), f = this._vary(620);
    this._tone(f, t, 0.16, 'triangle', 0.42 * k, f * 1.9);
    this._tone(f * 0.5, t, 0.1, 'sine', 0.3 * k, f * 0.9);
    this._bell(this._midi(88), t + 0.06, 0.3, 0.16 * k);
    this._bell(this._midi(95), t + 0.12, 0.35, 0.12 * k);
  }

  /** เห็ดกระโดดสี่สี: เด้งนุ่ม + โน้ตไต่ขึ้นตามสี (โด มี ซอล โดสูง) */
  shroom(i = 0) {
    const t = this._now(), n = [72, 76, 79, 84][i] || 72;
    this.mushroom(5);
    this._bell(this._midi(n), t + 0.02, 0.42, 0.24);
    this._bell(this._midi(n + 12), t + 0.09, 0.3, 0.09);
  }

  /** กระดานหก: ปลายไม้แตะพื้นนุ่ม ๆ (down) · ถีบตัวเด้งขึ้น (up) */
  seesaw(up = false) {
    const t = this._now(), f = this._vary(up ? 300 : 170);
    this._tone(f, t, up ? 0.16 : 0.12, 'sine', up ? 0.2 : 0.34, up ? f * 1.7 : f * 0.62);
    if (!up) this._noiseHit(t, 0.05, 'lowpass', 380, 0.2);
  }

  /** ไถลสไลเดอร์: ลมวูบไต่ลง ยาว ~1 วินาที */
  slide() {
    const t = this._now(), f = this._vary(880);
    this._noiseHit(t, 0.9, 'bandpass', 1500, 0.16);
    this._tone(f, t, 0.85, 'sine', 0.14, f * 0.36);
  }
  /** ลงถึงปลายสไลเดอร์: "ฮุย!" สองโน้ตร่าเริง */
  slideEnd() {
    const t = this._now();
    this._bell(this._midi(79), t, 0.24, 0.16); this._bell(this._midi(84), t + 0.08, 0.34, 0.18);
  }
  /** จ๊ะเอ๋! */
  peek() {
    const t = this._now(), f = this._vary(520);
    this._tone(f, t, 0.1, 'triangle', 0.2, f * 1.5); this._tone(f * 1.5, t + 0.13, 0.18, 'triangle', 0.22, f * 1.25);
  }

  /** แทรมโพลีน: สปริง "ด๊องง~" สั่นเร็วแล้วไต่ขึ้นตามตัวที่เด้งขึ้น */
  trampoline() {
    const t = this._now(), f = this._vary(180);
    const o = this.ctx.createOscillator(), lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 3.2, t + 0.38);
    lfo.frequency.value = 22;
    lg.gain.setValueAtTime(f * 0.25, t);
    lg.gain.exponentialRampToValueAtTime(2, t + 0.38);
    lfo.connect(lg).connect(o.frequency);
    o.connect(this._env(t, 0.005, 0.42, 0.45));
    [o, lfo].forEach((n) => { n.start(t); n.stop(t + 0.45); });
    this._noiseHit(t, 0.05, 'bandpass', 900, 0.2);
  }

  /** ชิงช้า: ลมวูบตอนผ่านจุดต่ำสุด — a = แรงแกว่ง 0..1 (ยิ่งแรงยิ่งดังยิ่งสูง) */
  swing(a = 0.5) {
    const t = this._now(), dur = 0.42;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(380 + a * 300, t);
    bp.frequency.exponentialRampToValueAtTime(900 + a * 900, t + dur * 0.5);
    bp.frequency.exponentialRampToValueAtTime(420, t + dur);
    src.connect(bp).connect(this._env(t, dur * 0.45, dur, 0.06 + a * 0.18));
    src.start(t);
    src.stop(t + dur + 0.02);
  }
  /** ชิงช้า: เชือก/โซ่เอี๊ยดเบา ๆ ตอนแกว่งสุดทาง */
  squeak(a = 0.5) {
    const t = this._now(), f = this._vary(1300, 0.1);
    this._tone(f, t, 0.09, 'sine', 0.05 + a * 0.08, f * 1.25);
  }

  /** กล่องกระดาษ: กรอบแกรบสามจังหวะ */
  box() {
    const t = this._now();
    [0, 0.07, 0.15].forEach((d, i) => this._noiseHit(t + d, 0.05, 'bandpass', 1800 + i * 500, 0.22));
    this._tone(160, t + 0.18, 0.12, 'sine', 0.25, 90);
  }

  /** นั่งเบาะ: ปุ๊บนุ่ม ๆ */
  sit() {
    const t = this._now();
    this._noiseHit(t, 0.12, 'lowpass', 600, 0.25);
    this._tone(200, t, 0.12, 'sine', 0.3, 130);
  }

  /** กล้อง: แชะ! (ม่านชัตเตอร์สองจังหวะ) + กริ๊งเล็ก ๆ */
  shutter() {
    const t = this._now();
    this._noiseHit(t, 0.03, 'highpass', 3000, 0.45);
    this._tone(2400, t, 0.02, 'square', 0.12);
    this._noiseHit(t + 0.07, 0.04, 'highpass', 2200, 0.4);
    this._tone(1600, t + 0.07, 0.025, 'square', 0.1);
    this._bell(this._midi(96), t + 0.14, 0.4, 0.1);
  }
  /** นับถอยหลังกล้อง: ติ๊ด */
  tick() { this._tone(1320, this._now(), 0.07, 'sine', 0.3); }

  /** ประตูวาป: ระยิบไต่ขึ้นเป็นอาร์เปจจิโอ + ลมหวีด */
  warp() {
    const t = this._now();
    [76, 79, 83, 86, 88, 91, 95].forEach((m, i) => this._bell(this._midi(m), t + i * 0.06, 0.4, 0.18));
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(600, t);
    bp.frequency.exponentialRampToValueAtTime(5000, t + 0.6);
    src.connect(bp).connect(this._env(t, 0.25, 0.7, 0.12));
    src.start(t);
    src.stop(t + 0.75);
  }

  /** ประตูกังหัน: กลอนคลิก → บานไม้เปิดนุ่ม ๆ */
  millDoor() {
    const t = this._now();
    this._tone(980, t, 0.03, 'triangle', 0.14, 620);
    this._noiseHit(t + 0.05, 0.05, 'bandpass', 1500, 0.12);
    this._tone(210, t + 0.09, 0.3, 'triangle', 0.08, 300);
    this._noiseHit(t + 0.1, 0.3, 'lowpass', 700, 0.1);
  }
  /** ออร่าพาบิน: พิณแก้วไต่ขึ้นสองช่วง + ลมระยิบตามดวงแสง */
  millAura() {
    const t = this._now();
    [72, 76, 79, 84, 86, 88, 91, 96].forEach((m, i) => this._bell(this._midi(m), t + i * 0.075, 0.7, 0.13));
    [79, 83, 86, 91, 95, 98].forEach((m, i) => this._bell(this._midi(m), t + 0.72 + i * 0.1, 0.6, 0.1));
    const src = this.ctx.createBufferSource(), bp = this.ctx.createBiquadFilter();
    src.buffer = this.noise; src.loop = true; bp.type = 'bandpass'; bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(900, t + 0.3); bp.frequency.exponentialRampToValueAtTime(5200, t + 1.5);
    src.connect(bp).connect(this._env(t + 0.3, 0.4, 1.3, 0.08));
    src.start(t + 0.3); src.stop(t + 1.75);
  }
  /** ถึงแล้ว: คอร์ดระฆังนุ่มคลี่ออก */
  millArrive() {
    const t = this._now();
    [72, 79, 84, 88].forEach((m) => this._bell(this._midi(m), t, 1.1, 0.12));
    [96, 100, 103].forEach((m, i) => this._bell(this._midi(m), t + 0.14 + i * 0.09, 0.6, 0.08));
  }
  /** ลงเรือ: จ๋อม */
  splash() {
    const t = this._now();
    this._tone(700, t, 0.12, 'sine', 0.3, 220);
    this._noiseHit(t + 0.02, 0.25, 'lowpass', 1400, 0.28);
  }
  /**
   * สัตว์ในแม่น้ำโดนน้ำ (ผู้ใช้ 27 ธ.ค. 2026): k = แรงกระทบ (1 แตะผิวน้ำ "ติ๋ง" · 2 มุดหัว/ตีปีก "จุ๋ม" · 3 ขึ้นไปกระโดดลงน้ำ "จ๋อม!" + หยดกระเซ็น)
   *   level 0..1 = ความดังตามระยะ · pan −1..1 = อยู่ซ้าย/ขวาของน้อง
   */
  critterSplash(k = 2, level = 1, pan = 0) {
    const t = this._now(), ctx = this.ctx;
    if (level < 0.02 || t - (this._plopAt ?? -1) < 0.06) return;   // โดนพร้อมกันหลายจุด (ลงใบบัวสองข้าง) = เสียงเดียว
    this._plopAt = t;
    const b = Math.min(1, Math.max(0, (k - 0.9) / 3.5)), f = this._vary(560 - 270 * b, 0.12), out = this.out;
    const g = ctx.createGain(), p = ctx.createStereoPanner?.();
    g.gain.value = level;
    if (p) { p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); g.connect(p).connect(out); } else g.connect(out);
    this.out = g;   // ทุกชั้นของเสียงนี้ไหลผ่านความดังตามระยะตัวเดียว
    try {
      this._tone(f * 1.5, t, 0.06 + 0.06 * b, 'sine', 0.1 + 0.24 * b, f * 0.6);                    // ตัวกระทบผิวน้ำ
      this._tone(f * 0.85, t + 0.045 + 0.04 * b, 0.07 + 0.07 * b, 'sine', 0.12 + 0.2 * b, f * 2.1);   // โพรงอากาศปิดตัว = "จ๋อม" ไต่ขึ้น
      const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), len = 0.1 + 0.34 * b;      // น้ำแตกกระจายแล้วจางเป็นทุ้ม
      src.buffer = this.noise; bp.type = 'bandpass'; bp.Q.value = 0.7;
      bp.frequency.setValueAtTime(3400, t); bp.frequency.exponentialRampToValueAtTime(620, t + len);
      src.connect(bp).connect(this._env(t, 0.008, len, 0.05 + 0.27 * b));
      src.start(t); src.stop(t + len + 0.02);
      for (let i = 0, n = Math.round(4 * b); i < n; i++) {   // หยดน้ำตกกลับ "ติ๋ง ๆ"
        const d = 0.2 + i * 0.075 + Math.random() * 0.05, ff = 1150 + Math.random() * 950;
        this._tone(ff, t + d, 0.04, 'sine', 0.075 - i * 0.012, ff * 1.4);
      }
    } finally { this.out = out; }
  }
  /**
   * พายเรือหนึ่งจังหวะ (เรียกทุก ~0.8 วิตอนเรือแล่น) — ผู้ใช้ 31 ต.ค. ขอให้ได้ยินชัด (เดิมเบาจนแทบไม่ได้ยิน)
   *   ไม้พายจ้วงน้ำ "จ๋อบ" → ลากน้ำ "ซู่ว" (กวาดความถี่ขึ้นลง) → หยดน้ำจากใบพาย "ติ๋ง ๆ" · level 0..1 = ความดังตามระยะ
   */
  paddle(level = 1) {
    const k = Math.max(0, Math.min(1, level));
    if (k < 0.03) return;
    const t = this._now(), f = this._vary(340, 0.12);
    this._tone(f, t, 0.09, 'sine', 0.24 * k, f * 0.55);
    this._noiseHit(t, 0.06, 'lowpass', 900, 0.2 * k);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(500, t + 0.05);
    bp.frequency.exponentialRampToValueAtTime(1500, t + 0.3);
    bp.frequency.exponentialRampToValueAtTime(700, t + 0.55);
    src.connect(bp).connect(this._env(t + 0.05, 0.18, 0.5, 0.2 * k));
    src.start(t + 0.05);
    src.stop(t + 0.6);
    for (let i = 0; i < 2; i++) {
      const d = 0.5 + i * 0.1 + Math.random() * 0.06, ff = 1300 + Math.random() * 900;
      this._tone(ff, t + d, 0.04, 'sine', 0.07 * k, ff * 1.4);
    }
  }
  /** เก็บดอกไม้: ปิ๊ง~ ระฆังแก้วไต่ขึ้นสามโน้ต + ดีดเบา ๆ · rare = ดอกสีรุ้ง (ไต่ยาวขึ้น) */
  pick(rare = false) {
    const t = this._now();
    this._tone(this._vary(520), t, 0.07, 'triangle', 0.18, 700);
    const notes = rare ? [81, 85, 88, 93, 97] : [81, 85, 88];
    notes.forEach((m, i) => this._bell(this._midi(m), t + 0.04 + i * 0.07, 0.45, 0.16 - i * 0.015));
  }
  /** เรือถึงจุดแวะ: กระดิ่งเรือสองที */
  bell() {
    const t = this._now();
    this._bell(this._midi(84), t, 0.5, 0.25);
    this._bell(this._midi(84), t + 0.22, 0.6, 0.22);
  }
  /**
   * น้ำพุ: เสียงซ่าต่อเนื่อง (สร้างครั้งแรกที่เรียก แล้วปรับแค่ความดัง) — level 0..1 ตามระยะน้องกับน้ำพุ
   *   ซ่ากลางสูง (ละอองตก) + ทุ้มต่ำ (น้ำไหลลงอ่าง) · ความดังกระเพื่อมช้า ๆ ให้ฟังเป็นน้ำจริง · หยดน้ำ "ติ๋ง" สุ่มตามความดัง
   */
  fountain(level = 0) {
    const ctx = this.ctx, now = ctx.currentTime;
    if (!this._fnt) {
      if (level < 0.01) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.6;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 650;
      const hiG = ctx.createGain(); hiG.gain.value = 0.55;
      const loG = ctx.createGain(); loG.gain.value = 0.7;
      const wob = ctx.createGain(); wob.gain.value = 0.8;
      const l1 = ctx.createOscillator(), l1g = ctx.createGain(); l1.frequency.value = 0.31; l1g.gain.value = 0.12;
      const l2 = ctx.createOscillator(), l2g = ctx.createGain(); l2.frequency.value = 3.3; l2g.gain.value = 0.06;
      l1.connect(l1g).connect(wob.gain); l2.connect(l2g).connect(wob.gain);
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(bp).connect(hiG).connect(wob);
      src.connect(lp).connect(loG).connect(wob);
      wob.connect(g).connect(this.out);
      [src, l1, l2].forEach((n) => n.start());
      this._fnt = { g, next: 0 };
    }
    const f = this._fnt;
    f.g.gain.setTargetAtTime(level * 0.32, now, 0.25);
    if (level > 0.08 && now >= f.next) {
      f.next = now + 0.12 + Math.random() * (0.5 - level * 0.3);
      const fr = 1300 + Math.random() * 2200;
      this._tone(fr, now + 0.01, 0.06, 'sine', 0.05 * level, fr * 1.5);
    }
  }

  /** กระโดดลงน้ำในอ่าง: "จ๋อม!" (เสียงลงต่ำเร็ว ๆ) + ซ่ากระเซ็น + หยดน้ำติ๋ง ๆ ตามหลัง · v = แรงตก */
  waterSplash(v = 8) {
    const t = this._now(), k = Math.min(1, 0.4 + Math.abs(v) / 14);
    this._tone(this._vary(900), t, 0.13, 'sine', 0.3 * k, 260);
    this._noiseHit(t, 0.32, 'bandpass', 2200, 0.42 * k);
    this._noiseHit(t + 0.02, 0.18, 'lowpass', 900, 0.3 * k);
    for (let i = 0; i < 4; i++) {
      const f = 1400 + Math.random() * 2000;
      this._tone(f, t + 0.12 + i * 0.07 + Math.random() * 0.04, 0.05, 'sine', 0.08 * k, f * 1.5);
    }
  }
  /** เดินลุยน้ำ: แจ๋บเบา ๆ */
  waterStep() {
    const t = this._now();
    this._noiseHit(t, 0.1, 'bandpass', this._vary(1900, 0.2), 0.16);
    this._tone(this._vary(700, 0.15), t, 0.05, 'sine', 0.06, 380);
  }

  /**
   * ก้าวเท้า (ผู้ใช้ 1 พ.ย.): อุ้งเท้านุ่มแตะพื้น "ตึ๊บ" ต่ำ ๆ + เสียดพื้นสั้น ๆ
   * run = หนักแน่นขึ้นนิด · alt = เท้าซ้าย/ขวาสลับระดับเสียงเล็กน้อย (ไม่ซ้ำซากแบบเครื่องจักร)
   */
  step(run = false, alt = false, kind = '') {
    const t = this._now(), v = run ? 1.25 : 1;
    // เสียงเท้าตามพื้น (ผู้ใช้ 8 พ.ย. "เดินบนพื้นต่างกัน เสียงต่างกัน"): main.js stepKind() เลือกชนิด
    if (kind === 'tile') {          // กระเบื้อง/หินอ่อนขัดมัน: ก๊อกใส ๆ สั้น
      const f = this._vary(alt ? 520 : 590, 0.1);
      this._tone(f, t, 0.035, 'sine', 0.11 * v, f * 0.7);
      this._noiseHit(t, 0.022, 'highpass', 2600, 0.13 * v);
    } else if (kind === 'stone') {  // หินปูพื้นกลางแจ้ง: แตะหนัก ๆ แห้ง ๆ
      const f = this._vary(alt ? 200 : 230, 0.12);
      this._tone(f, t, 0.05, 'sine', 0.15 * v, f * 0.6);
      this._noiseHit(t, 0.035, 'bandpass', this._vary(1500, 0.2), 0.14 * v);
    } else if (kind === 'wood') {   // พื้นไม้: ป๊อกกลวง ๆ มีเสียงก้องนิด
      const f = this._vary(alt ? 230 : 262, 0.08);
      this._tone(f, t, 0.08, 'triangle', 0.15 * v, f * 0.82);
      this._tone(f * 2.02, t, 0.04, 'sine', 0.05 * v);
      this._noiseHit(t, 0.03, 'bandpass', 950, 0.1 * v);
    } else if (kind === 'rug') {    // พรมนุ่ม: ตุ้บอู้อี้เบา ๆ
      this._noiseHit(t, 0.07, 'lowpass', alt ? 360 : 420, 0.17 * v);
      this._tone(this._vary(115, 0.1), t, 0.05, 'sine', 0.08 * v, 85);
    } else if (kind === 'grass') {  // หญ้า: ซวบ ๆ กรอบแกรบเบา ๆ
      this._noiseHit(t, 0.08, 'highpass', this._vary(3400, 0.2), 0.07 * v);
      this._noiseHit(t + 0.015, 0.06, 'bandpass', this._vary(1800, 0.2), 0.08 * v);
    } else if (kind === 'soft') {   // เบาะ/โซฟา/ชั้นคอนโดบุผ้า: ปุ๊บนุ่ม
      this._noiseHit(t, 0.06, 'lowpass', 300, 0.15 * v);
      this._tone(this._vary(150, 0.1), t, 0.06, 'sine', 0.1 * v, 105);
    } else {                        // เดิม (ถนนในเมือง)
      const f = this._vary(alt ? 150 : 172, 0.12);
      this._tone(f, t, 0.06, 'sine', run ? 0.22 : 0.17, f * 0.6);
      this._noiseHit(t, run ? 0.05 : 0.045, 'lowpass', alt ? 640 : 780, run ? 0.15 : 0.11);
    }
  }

  /** ชนลูกไหมพรม: บุ๊บ */
  boop() {
    const t = this._now(), f = this._vary(420);
    this._tone(f, t, 0.1, 'sine', 0.35, f * 0.7);
  }

  // ── ปราสาท (ผู้ใช้ 8 พ.ย.) ──
  /** เปิดโคมไฟ: สวิตช์ "แต๊ก" + ไฟติด "ปิ๊ง~" อุ่น ๆ */
  lampOn() {
    const t = this._now();
    this._noiseHit(t, 0.02, 'highpass', 2600, 0.3);
    this._tone(1800, t, 0.02, 'square', 0.08);
    [79, 83, 86].forEach((m, i) => this._bell(this._midi(m), t + 0.05 + i * 0.05, 0.35, 0.12));
  }
  /** ปิดโคมไฟ: สวิตช์ "แต๊ก" + เสียงหรี่ลง */
  lampOff() {
    const t = this._now();
    this._noiseHit(t, 0.02, 'highpass', 2200, 0.3);
    this._tone(1500, t, 0.02, 'square', 0.07);
    this._tone(620, t + 0.03, 0.18, 'sine', 0.12, 260);
  }
  /** จิบชา: "ซู้ด~" (ลมกรองไล่ความถี่ขึ้น) */
  sip() {
    const t = this._now(), src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 3;
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + 0.35);
    src.connect(bp).connect(this._env(t, 0.06, 0.4, 0.22));
    src.start(t); src.stop(t + 0.45);
    this._tone(this._vary(520), t + 0.4, 0.08, 'sine', 0.12, 700);
  }
  /** อร่อย! ระฆังแก้วไต่ขึ้นสดใส */
  yum() {
    const t = this._now();
    [84, 88, 91, 96].forEach((m, i) => this._bell(this._midi(m), t + i * 0.07, 0.4, 0.14));
  }
  // ── หน้าให้อาหาร (ผู้ใช้ 17 ธ.ค. 2026 — town/feed/) ──
  /** ฉีกปากถุง "แคว่ก" */
  rip() {
    const t = this._now();
    for (let i = 0; i < 5; i++) this._noiseHit(t + i * 0.022, 0.035, 'bandpass', 2200 + i * 520, 0.16);
    this._tone(620, t + 0.1, 0.07, 'sine', 0.1, 1100);
  }
  /** เม็ดข้าวลงชาม "กรุ๊ก" · k = ชามเต็มแค่ไหน (ชามโล่งดังก้อง ชามเต็มเสียงทึบแน่น) */
  kibbleTick(k = 0) {
    const t = this._now(), f = this._vary(1500 - k * 520, 0.28);
    this._noiseHit(t, 0.03, 'bandpass', this._vary(3100 - k * 900, 0.25), 0.12);
    this._tone(f, t, 0.035, 'sine', 0.05 * (1 - k * 0.4), f * 0.72);
  }
  /** เต็มพอดี: ระฆังแก้วสองเม็ด "ติ๊ง~ง" */
  fillDone() {
    const t = this._now();
    [84, 91].forEach((m, i) => this._bell(this._midi(m), t + i * 0.09, 0.5, 0.16));
  }
  /** มีดลงเขียง "ตึก!" + เนื้อนุ่ม ๆ · n = รอยที่เท่าไร (สูงขึ้นทีละรอย) */
  chop(n = 1) {
    const t = this._now(), f = this._vary(190 + n * 26, 0.04);
    this._tone(f, t, 0.09, 'triangle', 0.34, f * 0.6);
    this._noiseHit(t, 0.03, 'bandpass', 1300, 0.26);
    this._bell(this._midi(88 + n * 2), t + 0.015, 0.16, 0.05);
  }
  /** วางลงนุ่ม ๆ "แปะ" */
  plop() {
    const t = this._now(), f = this._vary(330, 0.08);
    this._tone(f, t, 0.1, 'sine', 0.24, f * 0.5);
    this._noiseHit(t, 0.05, 'lowpass', 900, 0.14);
  }
  /** ตักลอยขึ้น "วื้ด" */
  scoop() {
    const t = this._now(), f = this._vary(360, 0.06);
    this._tone(f, t, 0.2, 'sine', 0.13, f * 2.3);
    this._noiseHit(t, 0.12, 'highpass', 3600, 0.04);
  }
  /** งับขนม: "หงึบ" กรอบ ๆ สองจังหวะ */
  nom() {
    const t = this._now();
    this._noiseHit(t, 0.05, 'bandpass', this._vary(2400, 0.2), 0.32);
    this._tone(this._vary(260), t, 0.06, 'sine', 0.2, 180);
    this._noiseHit(t + 0.09, 0.04, 'bandpass', this._vary(3000, 0.2), 0.22);
  }
  /** ขนมเด้งออกจากตู้: "ป๊อก!" + ประกาย */
  pop() {
    const t = this._now();
    this._tone(this._vary(380), t, 0.08, 'sine', 0.32, 900);
    [88, 93].forEach((m, i) => this._bell(this._midi(m), t + 0.08 + i * 0.07, 0.35, 0.12));
  }
  /** ส่องกล้องดูดาว: เลนส์หมุน "ฟิ้ว" + ระยิบ */
  scope() {
    const t = this._now(), src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 2;
    bp.frequency.setValueAtTime(3000, t);
    bp.frequency.exponentialRampToValueAtTime(700, t + 0.4);
    src.connect(bp).connect(this._env(t, 0.05, 0.45, 0.16));
    src.start(t); src.stop(t + 0.5);
    [91, 95, 98, 103].forEach((m, i) => this._bell(this._midi(m), t + 0.3 + i * 0.08, 0.5, 0.09));
  }

  // ── ลูกแมวในห้องเลี้ยง (ผู้ใช้ 15 พ.ย. 2026 — home-cats.js kitSound) · เบากว่าเสียงตัวผู้เล่น เพราะดังได้หลายตัวพร้อมกัน ──
  /** กระโดด "ปุ๋ง~" นุ่มไต่ขึ้น · hi = ตัวเล็กเสียงสูงกว่า */
  kitHop(hi = 1) {
    const t = this._now(), f = this._vary(420 * hi, 0.08);
    this._tone(f, t, 0.13, 'sine', 0.16, f * 1.9);
    this._tone(f * 2, t + 0.02, 0.08, 'triangle', 0.04, f * 3.2);
  }
  /** ลงพื้น "ตุ๊บ" เบา ๆ */
  kitLand() {
    const t = this._now();
    this._tone(this._vary(170, 0.1), t, 0.07, 'sine', 0.16, 110);
    this._noiseHit(t, 0.04, 'lowpass', 600, 0.1);
  }
  /** งับข้าว "หงับ" กรอบเบา ๆ (ถี่ ๆ ระหว่างกิน) */
  kitNom() {
    const t = this._now();
    this._noiseHit(t, 0.035, 'bandpass', this._vary(2800, 0.25), 0.14);
    this._tone(this._vary(330, 0.15), t, 0.04, 'sine', 0.07, 240);
  }
  /** ลงอ่าง "จ๋อม" นุ่ม + หยดน้ำ */
  kitSplash() {
    const t = this._now();
    this._noiseHit(t, 0.22, 'lowpass', 1400, 0.22);
    this._tone(this._vary(300), t, 0.16, 'sine', 0.14, 760);
    [0.12, 0.2].forEach((d) => this._tone(this._vary(1200, 0.2), t + d, 0.05, 'sine', 0.06, 1800));
  }
  /** ฟองสบู่แตก "ปุ๊" ใส ๆ */
  bubblePop() {
    const t = this._now(), f = this._vary(900, 0.4);
    this._tone(f, t, 0.05, 'sine', 0.07, f * 1.8);
  }
  /** สะบัดตัวไล่น้ำ "พรืด ๆ" */
  kitShake() {
    const t = this._now();
    for (let i = 0; i < 4; i++) this._noiseHit(t + i * 0.07, 0.06, 'bandpass', this._vary(1800, 0.3), 0.1);
  }
  /** ลูกแมวร้อง "เมี้ยว~" เสียงเล็กแหลมนุ่ม (สั้นกว่า เบากว่า meow ของตัวโต) · hi = ตัวเล็กเสียงสูงกว่า */
  kitMeow(hi = 1) {
    const t = this._now(), k = this._vary(hi, 0.14), dur = 0.24 + Math.random() * 0.08;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(900 * k, t);
    o.frequency.exponentialRampToValueAtTime(1500 * k, t + 0.07);
    o.frequency.exponentialRampToValueAtTime(1050 * k, t + dur);
    const vowel = this.ctx.createBiquadFilter();   // "มี-เอี้ยว" สระกวาดขึ้นแล้วลง
    vowel.type = 'bandpass';
    vowel.Q.value = 4;
    vowel.frequency.setValueAtTime(1000, t);
    vowel.frequency.exponentialRampToValueAtTime(3000, t + 0.08);
    vowel.frequency.exponentialRampToValueAtTime(1400, t + dur);
    o.connect(vowel).connect(this._env(t, 0.025, dur, 0.32));
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  /** ฝักบัวในห้องเลี้ยง: น้ำไหลซ่า ต่อเนื่อง (เรียกทุกเฟรมด้วยความดัง 0..1 แบบ fountain) — ซ่าใสกว่าน้ำพุ + หยดติ๋งเบา ๆ */
  shower(level = 0) {
    const ctx = this.ctx, now = ctx.currentTime;
    if (!this._shw) {
      if (level < 0.01) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
      const wob = ctx.createGain(); wob.gain.value = 0.85;
      const l1 = ctx.createOscillator(), l1g = ctx.createGain(); l1.frequency.value = 0.5; l1g.gain.value = 0.1;
      l1.connect(l1g).connect(wob.gain);
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(hp).connect(lp).connect(wob).connect(g).connect(this.out);
      [src, l1].forEach((n) => n.start());
      this._shw = { g, next: 0 };
    }
    const f = this._shw;
    f.g.gain.setTargetAtTime(level * 0.16, now, 0.3);
    if (level > 0.1 && now >= f.next) {
      f.next = now + 0.1 + Math.random() * 0.35;
      const fr = 1600 + Math.random() * 2400;
      this._tone(fr, now + 0.01, 0.05, 'sine', 0.035 * level, fr * 1.4);
    }
  }
  /** ถูตัวน้อง "ฟืด ๆ" นุ่ม ๆ · sponge = ฟองน้ำ (ทุ้มฟูกว่า + ฟองแตกเบา ๆ) · ไม่ใส่ = สบู่ก้อนลื่น ๆ */
  soapRub(sponge = 0) {
    const t = this._now(), f = this._vary(sponge ? 1150 : 1700, 0.2);
    this._noiseHit(t, sponge ? 0.11 : 0.08, 'bandpass', f, sponge ? 0.085 : 0.06);
    if (Math.random() < 0.5) { const q = this._vary(sponge ? 620 : 840, 0.25); this._tone(q, t + 0.02, 0.05, 'sine', 0.035, q * 1.5); }
  }
  /** กดขวดปั๊มสบู่ "ฟึบ—ปุ๊ด" */
  pump() {
    const t = this._now(), f = this._vary(520, 0.08);
    this._noiseHit(t, 0.06, 'lowpass', 1500, 0.13);
    this._tone(f, t + 0.07, 0.12, 'sine', 0.17, f * 0.55);
    this._noiseHit(t + 0.09, 0.07, 'bandpass', this._vary(2100, 0.15), 0.07);
  }
  /** เลียน้ำ "แจ๊บ" เบา ๆ (ลูกแมวดื่มน้ำที่น้ำพุ) */
  kitLap() {
    const t = this._now();
    this._noiseHit(t, 0.03, 'bandpass', this._vary(1900, 0.25), 0.09);
    this._tone(this._vary(620, 0.2), t, 0.035, 'sine', 0.05, 900);
  }
  /** ขุดทราย "ซวบ ๆ" (ห้องน้ำแมว) */
  kitScratch() {
    const t = this._now();
    for (let i = 0; i < 3; i++) this._noiseHit(t + i * 0.08, 0.05, 'highpass', this._vary(3200, 0.3), 0.07);
  }
  /** มึนหัว "หวิ๊ว~ ว~ ว" เสียงส่ายลงช้า ๆ (ยกน้องแกว่งรัว ๆ จนเวียนหัว) */
  kitDizzy() {
    const t = this._now(), o = this.ctx.createOscillator(), lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(900, t);
    o.frequency.exponentialRampToValueAtTime(380, t + 0.9);
    lfo.frequency.setValueAtTime(9, t);
    lfo.frequency.linearRampToValueAtTime(4, t + 0.9);
    lg.gain.value = 60;
    lfo.connect(lg).connect(o.frequency);
    o.connect(this._env(t, 0.03, 0.95, 0.12));
    [o, lfo].forEach((n) => { n.start(t); n.stop(t + 1); });
    [91, 94, 98].forEach((m, i) => this._bell(this._midi(m), t + 0.15 + i * 0.12, 0.25, 0.05));
  }
  /** อาบเสร็จ / กินอิ่ม: ระฆังแก้วเล็ก ๆ "ติ๊ง~" */
  kitHappy() {
    const t = this._now();
    [88, 92, 95].forEach((m, i) => this._bell(this._midi(m), t + i * 0.06, 0.32, 0.07));
  }
  /** จ๊ะเอ๋: แตะโดนอึหลอก "ปู้ด~ ว้า ว้า ว้าาา" ทรอมโบนเศร้าตลก ๆ (ผู้ใช้ 18 ธ.ค.) */
  poop() {
    const t = this._now();
    this._noiseHit(t, 0.09, 'lowpass', 420, 0.3);
    this._tone(150, t, 0.16, 'triangle', 0.28, 95);
    [[392, 0.16], [370, 0.32], [349, 0.48]].forEach(([f, d]) => this._tone(f, t + d, 0.13, 'triangle', 0.2, f * 0.96));
    this._tone(330, t + 0.64, 0.5, 'triangle', 0.22, 247);
  }
  // ── ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. 2026 — town/potion/) ──
  /** เปิดหน้าหม้อ: น้ำเดือดปุด ๆ + ระฆังแก้วสองเม็ด */
  potionOpen() {
    const t = this._now();
    [0, 0.09, 0.2].forEach((d, i) => this._tone(this._vary(230 + i * 70), t + d, 0.09, 'sine', 0.2, 480 + i * 110));
    [86, 93].forEach((m, i) => this._bell(this._midi(m), t + 0.12 + i * 0.1, 0.45, 0.09));
  }
  /** ดื่มน้ำยา: อึก อึก แล้วเสียงตามฤทธิ์ */
  potionDrink(kind = '') {
    const t = this._now();
    [0, 0.15].forEach((d, i) => this._tone(this._vary(300 - i * 20), t + d, 0.1, 'sine', 0.3, 190));
    const u = t + 0.34;
    if (kind === 'zoom') { this._noiseHit(u, 0.3, 'bandpass', 2400, 0.08); [79, 83, 86, 91, 95].forEach((m, i) => this._bell(this._midi(m), u + i * 0.05, 0.3, 0.12)); }
    else if (kind === 'giant') { this._tone(130, u, 0.4, 'triangle', 0.34, 330); this._tone(82, u + 0.34, 0.24, 'sine', 0.4, 58); this._bell(this._midi(79), u + 0.4, 0.5, 0.1); }
    else if (kind === 'tiny') { this._tone(620, u, 0.3, 'sine', 0.26, 1700); [98, 103].forEach((m, i) => this._bell(this._midi(m), u + 0.26 + i * 0.08, 0.3, 0.1)); }
    else {   // ฟองยักษ์: เป่าลมพองขึ้น "ฟู่~" แล้วเด้ง "ดึ๋ง ดึ๋ง"
      this._noiseHit(u, 0.42, 'bandpass', 900, 0.05); this._tone(210, u, 0.42, 'sine', 0.2, 620);
      [0.44, 0.62, 0.77].forEach((d, i) => this._tone(520 - i * 40, u + d, 0.13, 'sine', 0.2 - i * 0.05, 300 - i * 10));
      [91, 95, 98].forEach((m, i) => this._bell(this._midi(m), u + 0.46 + i * 0.07, 0.35, 0.07));
    }
  }
  /** ในฟองยักษ์: ดีดตัวลอยขึ้น "บุ๋ง~" · แตะพื้น "ดึ๋ง" · ฟองแตก "ป๊อก" */
  bubbleUp() { const t = this._now(), f = this._vary(300, 0.12); this._tone(f, t, 0.2, 'sine', 0.2, f * 2.1); this._tone(f * 3, t + 0.1, 0.07, 'sine', 0.05, f * 4.4); }
  bubbleLand() { const t = this._now(), f = this._vary(360, 0.1); this._tone(f, t, 0.1, 'sine', 0.17, f * 0.62); this._tone(f * 0.8, t + 0.1, 0.12, 'sine', 0.08, f * 0.56); }
  bubbleBurst() { const t = this._now(); this._noiseHit(t, 0.05, 'highpass', 2200, 0.1); this._tone(880, t, 0.07, 'sine', 0.22, 1900); [1500, 1900, 2400].forEach((f, i) => this._tone(this._vary(f), t + 0.07 + i * 0.05, 0.04, 'sine', 0.06, f * 1.4)); }
  /** หมดฤทธิ์: ระฆังไล่ลงเบา ๆ */
  potionEnd() {
    const t = this._now();
    [88, 84, 79].forEach((m, i) => this._bell(this._midi(m), t + i * 0.11, 0.45, 0.1));
  }
  // ── ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026 — town/candy/) ──
  /** น้องหุ่นสายไหมทัก: กระดิ่งโบ + "ปี๊บ-ปู๊บ" ร่าเริง */
  candyHi() {
    const t = this._now(), k = this._vary(1, 0.05);
    [84, 91].forEach((m, i) => this._bell(this._midi(m), t + i * 0.07, 0.35, 0.12));
    this._tone(700 * k, t + 0.14, 0.09, 'triangle', 0.14, 980 * k); this._tone(930 * k, t + 0.26, 0.13, 'triangle', 0.15, 1320 * k);
  }
  candyPick() { const t = this._now(), f = this._vary(620); this._tone(f, t, 0.07, 'sine', 0.2, f * 1.4); }
  candyPaid() { const t = this._now(); [79, 84, 88].forEach((m, i) => this._bell(this._midi(m), t + i * 0.07, 0.35, 0.13)); }
  /** ฝาโดมเครื่องปั่นเปิด */
  candyLid() { const t = this._now(), f = this._vary(420); this._tone(f, t, 0.2, 'sine', 0.16, f * 1.6); this._bell(this._midi(90), t + 0.18, 0.3, 0.07); }
  /** เครื่องปั่นหมุน "ฟู่ววว" ยาว ~3.5 วิ เร่งขึ้นแล้วคงที่ + โน้ตกุ๊กกิ๊กไต่ขึ้น */
  candySpin() {
    const t = this._now(), o = this.ctx.createOscillator(), f = this._vary(150);
    o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + 0.7); o.frequency.setValueAtTime(f * 2.1, t + 2.9); o.frequency.exponentialRampToValueAtTime(f, t + 3.6);
    o.connect(this._env(t, 0.4, 3.6, 0.09)); o.start(t); o.stop(t + 3.7);
    this._noiseHit(t, 3.4, 'bandpass', 2100, 0.05);
    [72, 76, 79, 84, 79, 83, 86, 91].forEach((m, i) => this._bell(this._midi(m), t + 0.5 + i * 0.36, 0.3, 0.06));
  }
  /** กระปุกน้ำตาลแตะชั้น/ปิดฝา "กริ๊ก" */
  candyJar() { const t = this._now(); this._bell(this._midi(93), t, 0.16, 0.1); this._bell(this._midi(100), t + 0.02, 0.12, 0.06); this._tone(this._vary(520), t, 0.04, 'triangle', 0.12, 420); }
  /** เปิดฝา/โผล่ขึ้นมา "ป๊อก!" */
  candyPop() { const t = this._now(), f = this._vary(380); this._tone(f, t, 0.08, 'sine', 0.24, f * 2.4); this._bell(this._midi(96), t + 0.08, 0.25, 0.06); }
  /** จ้วงน้ำตาล "ซวบ" */
  candyScoop() { const t = this._now(); this._noiseHit(t, 0.13, 'bandpass', 3600, 0.12); this._noiseHit(t + 0.1, 0.1, 'bandpass', 4600, 0.08); }
  /** เทน้ำตาล "ซ่าาา" เม็ดกระทบโลหะกุ๊งกิ๊ง */
  candyPour() { const t = this._now(); this._noiseHit(t, 0.34, 'highpass', 5200, 0.07); for (let i = 0; i < 6; i++) this._bell(this._midi(98 + ((i * 5) % 9)), t + 0.05 + i * 0.05, 0.1, 0.03); }
  /** โยนกระปุกกลับชั้น "ฟิ้ว" */
  candyToss() { const t = this._now(), f = this._vary(460); this._tone(f, t, 0.36, 'sine', 0.14, f * 2); }
  /** คุ้ยหาของใต้เคาน์เตอร์ "กุก ๆ แกรก" */
  candyRummage() { const t = this._now(); [0, 0.07, 0.15].forEach((d, i) => { this._noiseHit(t + d, 0.05, 'bandpass', this._vary(1100 + i * 500, 0.2), 0.12); this._tone(this._vary(210 + i * 40, 0.1), t + d, 0.05, 'triangle', 0.12, 150); }); }
  /** ยืดปากลูกโป่งสวมหัวสูบ "เอี๊ยด-แปะ" */
  candyStretch() { const t = this._now(); this._tone(this._vary(640), t, 0.18, 'triangle', 0.08, 1050); this._tone(240, t + 0.2, 0.06, 'sine', 0.24, 130); }
  /** พองเป็นรูป "ปุ๊ง~" */
  candyPuff() { const t = this._now(), f = this._vary(260); this._tone(f, t, 0.24, 'sine', 0.3, f * 2.6); this._noiseHit(t, 0.16, 'lowpass', 1400, 0.1); [88, 95, 100].forEach((m, i) => this._bell(this._midi(m), t + 0.14 + i * 0.06, 0.4, 0.1)); }
  /** เป่าลม "ฟืด" สูงขึ้นทีละจังหวะ */
  candyPump(i = 0) { const t = this._now(), f = 230 + i * 80; this._noiseHit(t, 0.28, 'bandpass', 1500 + i * 500, 0.2); this._tone(this._vary(f), t, 0.3, 'sine', 0.16, f * 1.9); }
  /** ผูกปม: ยางลั่น "เอี๊ยด-ป๊อก" */
  candyTie() { const t = this._now(); this._tone(900, t, 0.12, 'triangle', 0.09, 1500); this._tone(1300, t + 0.13, 0.05, 'sine', 0.2, 600); }
  candyGive() { const t = this._now(); [76, 83, 88, 95].forEach((m, i) => this._bell(this._midi(m), t + i * 0.055, 0.4, 0.12)); }
  /** ปล่อยลูกโป่งลอย "ฟิ้ววว~" */
  candyFree() { const t = this._now(), f = this._vary(420); this._tone(f, t, 0.9, 'sine', 0.13, f * 2.8); [91, 96, 103].forEach((m, i) => this._bell(this._midi(m), t + 0.3 + i * 0.16, 0.5, 0.06)); }
  // ── ลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026 — town/cafe/) ──
  /** หุ่นยนต์ออกจากร้าน: กระดิ่งประตู "ติ๊ง-ต่อง" */
  botDoor() {
    const t = this._now();
    [88, 84].forEach((m, i) => this._bell(this._midi(m), t + i * 0.16, 0.5, 0.13));
  }
  /** ล้อหุ่นยนต์กลิ้ง "ครืด ๆ" เบา ๆ · v = ความเร็ว 0..1 */
  botRoll(v = 1) {
    const t = this._now(), f = this._vary(150 + v * 70, 0.06);
    this._noiseHit(t, 0.16, 'lowpass', 380 + v * 260, 0.07 + v * 0.06);
    this._tone(f, t, 0.15, 'triangle', 0.035 + v * 0.03, f * 1.12);
  }
  /** หุ่นยนต์แมวร้อง "เมี้ยว-บี๊บ" — เสียงเหมียวสั่นแบบหุ่น ตามด้วยบี๊บสองเม็ด · hi = สูงต่ำ */
  botMeow(hi = 1) {
    const t = this._now(), k = this._vary(hi, 0.06), dur = 0.4;
    const o = this.ctx.createOscillator(), lfo = this.ctx.createOscillator(), lg = this.ctx.createGain(), bp = this.ctx.createBiquadFilter();
    o.type = 'square';
    o.frequency.setValueAtTime(620 * k, t);
    o.frequency.exponentialRampToValueAtTime(1040 * k, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(700 * k, t + dur);
    lfo.type = 'square'; lfo.frequency.value = 26; lg.gain.value = 34 * k;   // สั่นเป็นขั้นแบบหุ่นยนต์
    lfo.connect(lg).connect(o.frequency);
    bp.type = 'bandpass'; bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2700, t + 0.14);
    bp.frequency.exponentialRampToValueAtTime(1200, t + dur);
    o.connect(bp).connect(this._env(t, 0.03, dur, 0.15));
    [o, lfo].forEach((n) => { n.start(t); n.stop(t + dur + 0.03); });
    [1320, 1760].forEach((f, i) => this._tone(f * k, t + dur + 0.04 + i * 0.09, 0.07, 'sine', 0.13));
  }
  /** หุ่นยนต์ดีใจ/ลาก่อน "ปิ๊บ ปี้ เมี้ยว~" ไต่ขึ้น */
  botHappy() {
    const t = this._now();
    [880, 1109, 1319].forEach((f, i) => this._tone(f, t + i * 0.085, 0.075, 'triangle', 0.15, f * 1.05));
    this._tone(980, t + 0.3, 0.26, 'triangle', 0.13, 1560);
    this._bell(this._midi(96), t + 0.5, 0.35, 0.08);
  }
  /** เปิดแท็บเล็ตสั่งอาหาร "ฟึบ~ ติ๊ง" */
  tabletOn() {
    const t = this._now();
    this._noiseHit(t, 0.12, 'highpass', 2600, 0.05);
    [81, 88].forEach((m, i) => this._bell(this._midi(m), t + 0.05 + i * 0.09, 0.4, 0.11));
  }
  /** วางจานลงโต๊ะไม้ "ก๊อก กริ๊ง" */
  dish() {
    const t = this._now();
    this._tone(this._vary(240, 0.05), t, 0.07, 'sine', 0.2, 150);
    this._bell(this._midi(97), t + 0.012, 0.22, 0.09);
    this._bell(this._midi(101), t + 0.05, 0.18, 0.05);
  }
  /** หยิบจานขึ้น "กริ๊ก" */
  dishUp() {
    const t = this._now();
    this._bell(this._midi(103), t, 0.14, 0.08);
    this._bell(this._midi(98), t + 0.045, 0.16, 0.06);
  }
  /** ขวดสเปรย์ "ฟื้ด" — ไกคลิกเบา ๆ แล้วละอองพุ่ง (n = ทีที่เท่าไร เสียงสูงขึ้นนิด) */
  spray(n = 0) {
    const t = this._now();
    this._tone(1900 + n * 160, t, 0.025, 'sine', 0.05, 1200);
    this._noiseHit(t + 0.015, 0.2, 'bandpass', this._vary(5600 + n * 500, 0.06), 0.2);
    this._noiseHit(t + 0.03, 0.26, 'highpass', 7600, 0.07);
  }
  /** ผ้าถูโต๊ะ "ฟืด-เอี๊ยด" เบา ๆ */
  wipe() {
    const t = this._now(), f = this._vary(1150, 0.12);
    this._noiseHit(t, 0.17, 'bandpass', this._vary(2300, 0.2), 0.1);
    this._tone(f, t + 0.05, 0.09, 'sine', 0.035, f * 1.35);
  }
  // ── ลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026 — town/picnic/) · หุ่นตัวนี้เดินสองขา แข็งแรง ยืดหดตัวได้ ──
  /** ก้าวเดินของหุ่น "ตุ้บ ๆ" นุ่ม ๆ + เสียงข้อต่อเบา ๆ · v = ความเร็ว 0..1 */
  pkStep(v = 1) {
    const t = this._now(), f = this._vary(172, 0.08);
    this._noiseHit(t, 0.055, 'lowpass', 520, 0.08 + 0.07 * v);
    this._tone(f, t, 0.07, 'sine', 0.09 + 0.05 * v, f * 0.62);
    this._tone(this._vary(1180, 0.05), t + 0.03, 0.035, 'triangle', 0.018, 1420);
  }
  /** ยืด/หดตัว "ฟี้~ว" · d = 1 ยืดขึ้น, −1 หดลง */
  pkSlide(d = 1) {
    const t = this._now(), a = d > 0 ? 330 : 720, b = d > 0 ? 760 : 300;
    this._tone(a, t, 0.42, 'sine', 0.075, b);
    this._tone(a * 1.5, t, 0.42, 'triangle', 0.02, b * 1.5);
    for (let i = 0; i < 4; i++) this._noiseHit(t + 0.06 + i * 0.085, 0.02, 'bandpass', 1900 + (d > 0 ? i : 3 - i) * 260, 0.05);
    this._bell(this._midi(d > 0 ? 91 : 84), t + 0.42, 0.18, 0.05);
  }
  /** ยกถาดชูเหนือหัว "ฮึบ!" */
  pkHup() {
    const t = this._now(), k = this._vary(1, 0.05);
    this._noiseHit(t, 0.09, 'bandpass', 1500, 0.09);
    this._tone(300 * k, t + 0.03, 0.17, 'triangle', 0.2, 560 * k);
    this._tone(604 * k, t + 0.03, 0.15, 'square', 0.022, 1120 * k);
    [84, 88, 91].forEach((m, i) => this._bell(this._midi(m), t + 0.2 + i * 0.055, 0.3, 0.07));
  }
  /** บานกระจกตู้ขนมเลื่อน "ครืด" · open = 1 เปิด, 0 ปิด */
  pkDoor(open = 1) {
    const t = this._now();
    this._noiseHit(t, 0.2, 'bandpass', open ? 1100 : 900, 0.075);
    this._tone(open ? 420 : 520, t, 0.18, 'sine', 0.03, open ? 560 : 400);
    this._bell(this._midi(open ? 98 : 93), t + 0.19, 0.16, 0.05);
  }
  /** แก้วกระทบเบา ๆ "กิ๊ง" · up = 1 หยิบจากชั้น, 0 วางใต้หัวกด */
  pkGlass(up = 1) {
    const t = this._now();
    this._bell(this._midi(up ? 105 : 100), t, 0.24, 0.07);
    this._bell(this._midi(up ? 109 : 103), t + 0.03, 0.18, 0.035);
  }
  /** กดหัวน้ำ "แกร๊ก" แล้วน้ำไหลลงแก้ว เสียงสูงขึ้นตามน้ำที่เต็ม · dur = วินาที */
  pkPour(dur = 1.1) {
    const t = this._now();
    this._noiseHit(t, 0.03, 'highpass', 2600, 0.12);
    this._tone(1300, t, 0.025, 'square', 0.03, 900);
    const n = Math.max(4, Math.round(dur / 0.085));
    for (let i = 0; i < n; i++) {
      const u = i / n, at = t + 0.05 + u * dur;
      this._noiseHit(at, 0.11, 'bandpass', 900 + u * 1500, 0.05);
      const f = this._vary(420 + u * 620, 0.12);
      this._tone(f, at + Math.random() * 0.03, 0.05, 'sine', 0.035, f * 1.5);
    }
  }
  /** แต่งหน้าแก้ว/ทำเสร็จ "ป๊อบ ติ๊ง" */
  pkPop() {
    const t = this._now(), f = this._vary(420, 0.06);
    this._tone(f, t, 0.07, 'sine', 0.2, f * 2.1);
    [93, 100].forEach((m, i) => this._bell(this._midi(m), t + 0.06 + i * 0.07, 0.35, 0.08));
  }
  /** เศษอาหารหล่นลงถัง "ตุ้บ แซ่ก" นุ่ม ๆ */
  pkPlop() {
    const t = this._now(), f = this._vary(210, 0.08);
    this._tone(f, t, 0.11, 'sine', 0.2, f * 0.55);
    this._noiseHit(t, 0.07, 'lowpass', 620, 0.12);
    this._noiseHit(t + 0.07, 0.12, 'bandpass', this._vary(2300, 0.15), 0.04);
  }
  /** ไม้กวาดเล็กปัดโต๊ะ "แซ่ก" */
  pkSweep() {
    const t = this._now();
    this._noiseHit(t, 0.13, 'bandpass', this._vary(3600, 0.18), 0.07);
    this._noiseHit(t + 0.05, 0.09, 'highpass', 6200, 0.03);
  }
  /** ล้างจานฟองฟู "บุ๋ง ๆ" */
  pkScrub() {
    const t = this._now(), f = this._vary(640, 0.25);
    this._noiseHit(t, 0.12, 'bandpass', this._vary(1700, 0.2), 0.05);
    this._tone(f, t + 0.02, 0.05, 'sine', 0.06, f * 1.7);
    this._tone(f * 1.3, t + 0.09, 0.04, 'sine', 0.04, f * 2.1);
  }
  /** หุ่นงีบ: กรนเบา ๆ "ครอก~ ฟี้" · k = ความดังตามระยะ 0..1 */
  pkSnore(k = 1) {
    const t = this._now(), f = this._vary(118, 0.05);
    this._tone(f, t, 0.55, 'triangle', 0.055 * k, f * 1.35);
    this._noiseHit(t + 0.05, 0.5, 'lowpass', 420, 0.035 * k);
    this._tone(620, t + 0.95, 0.5, 'sine', 0.028 * k, 980);
  }
}
