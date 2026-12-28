/**
 * โหลเก็บปลาของโหมดผจญภัยประจำสัปดาห์ (ผู้ใช้เลือก 29 ธ.ค. 2026) — ใช้ทั้งในเกม (Game.fish) และหน้าทดลอง fish-lab.html
 *   ของกินทุกอย่างเป็นปลาชนิดเดียว เก็บแล้วเปลี่ยนสี ลอยเข้าโหลแก้วที่ตามหลังน้องทั้งด่าน
 *   ชน/ตกหลุม = โหลเขย่า ปลาบางส่วนกระเด็นออก กลับสีเดิม ลอยรออยู่ข้างหน้าให้เก็บคืน
 *   ปลาปักเป้า = พองรับการชนแทน 1 ครั้ง
 *   ลูกสมุนกล้วย = คว้าปลาจากโหลวิ่งหนี แล้วหันมายั่วเป็นช่วง ๆ ตอนนั้นเกมบอกให้ปา ผู้เล่นกดปาไหมพรมเอง
 *   มินิเกมกลางด่าน = พักทั้งหมด (rest) ปลาที่ค้างอยู่ข้างนอกกลับเข้าโหลให้เลย
 * พิกัด: โหล/ลูกสมุน = จอ · ปลาที่กระเด็นกับปลาปักเป้าที่รอเก็บ = โลก (+ camera)
 * ภาพจริงจากนักวาด: วางไฟล์ใน render/fish-slots/ (ดู README ในนั้น)
 */
import { BODY, GROUND_Y, PLAYER_X, SPEED, VIEW } from './config.js';
import { drawFish, pickupAura } from './render/entities.js';
import { drawSlot, hasArt, loadFishArt } from './render/fish-art.js';
import { sfx } from './audio.js';
import { drawPuffer } from './render/puffer.js';
import { drawFishJar, JAR, SLOTS } from './render/fish-jar.js';
import { drawYarnBall, drawYarnString, drawYarnWrap } from './render/yarn.js';
import { drawBanana, loadBanana } from './render/minions/banana.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { drawScared } from './run-extras.js';
import { jelly, label } from './render/mini-banner.js';

export const TRAIN = {
  lose: 0.3,          // ชนหนึ่งครั้งปลากระเด็นออกกี่ส่วนของทั้งโหล
  loseMin: 4, pieces: 14,
  steal: 0.2,         // ลูกสมุนคว้าไปกี่ส่วน
  stealMin: 5, carry: 6,
  chances: 3,         // หันมายั่วกี่รอบก่อนหนีไป
  tease: 58,          // ยั่วค้างอยู่ใกล้ตัวกี่เฟรม (= ช่วงที่ปาโดน)
  bonus: 5,           // ปาโดน = ได้ปลาเพิ่ม
  marks: [50, 150, 300],
  dye: 'pink',        // สีปลาที่เก็บแล้ว (DYES)
  flight: 15, reload: 46,
};
const CAT = PLAYER_X + BODY.standW / 2, R = 9.2, MID = 36, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
/** สีปลาที่เก็บแล้ว: องศาที่หมุนจากสีเดิม (เขียวน้ำทะเล) · หลายค่า = คละสีในฝูง */
export const DYES = { pink: [162], purple: [96], mixed: [162, 96, 218, 128] };
const DYED = new Map();
/** ปลาย้อมสี — หมุนสีจากภาพปลาตัวจริงทีละพิกเซล เก็บไว้ใช้ซ้ำ (ตา ขาว ดำ ไม่เปลี่ยน) */
function dyed(deg) {
  let s = DYED.get(deg); if (s) return s;
  const r = 12.5, w = r * 5.4, h = r * 4.6, k = 3, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  const g = cv.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, cv.width / 2, cv.height / 2); drawFish(g, 0, 0, r);
  const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const R0 = d[i] / 255, G0 = d[i + 1] / 255, B0 = d[i + 2] / 255, hi = Math.max(R0, G0, B0), lo = Math.min(R0, G0, B0), c = hi - lo; if (c < 0.02) continue;
    const l = (hi + lo) / 2, sat = Math.min(1, (c / (1 - Math.abs(2 * l - 1) || 1)) * 1.25), hue = ((hi === R0 ? (G0 - B0) / c : hi === G0 ? (B0 - R0) / c + 2 : (R0 - G0) / c + 4) * 60 + deg + 720) % 360, l2 = l + (1 - l) * 0.3 * clamp((l - 0.12) / 0.3), a = sat * Math.min(l2, 1 - l2);
    const f = (n) => { const q = (n + hue / 30) % 12; return Math.round((l2 - a * Math.max(-1, Math.min(q - 3, 9 - q, 1))) * 255); };
    d[i] = f(0); d[i + 1] = f(8); d[i + 2] = f(4);
  }
  g.putImageData(im, 0, 0); s = { cv, w: cv.width / k / r, h: cv.height / k / r }; DYED.set(deg, s); return s;
}
const LINES = { grab: 'ปลานี่ของข้า!', tease: ['จับไม่ทันหรอก แบร่!', 'ช้าจังเลย!', 'มาเอาคืนสิ!'], gone: 'ขอบใจนะ ฮ่า ๆ!', dodge: 'พลาด! ฮ่า ๆ', tied: 'ว้าย ติดแหง็ก!' };

// ── ภาพลูกสมุนที่เตรียมไว้ ── ตัวจริงวาดจากไฟล์เวกเตอร์ 11 ชิ้น สดทุกเฟรมหนักกว่าทั้งฉาก (วัดแล้ว ~20 ms)
// จึงวาดทุกท่าเก็บไว้ครั้งเดียวก่อนเริ่มวิ่ง · ท่า: [จำนวนภาพ, ยาวกี่วินาที]
const SHOTS = { dizzy: [32, 1.6], walk: [20, 1], taunt: [36, 1.6], tpose: [1, 1] }, BOX = { w: 150, h: 116, x: 75, y: 106, s: 0.72, k: 2.25 }, SHOT = {};
const THIEF = { walk: 'M1', taunt: 'M2', dizzy: 'M3', tpose: 'M4' };      // ช่องภาพจริงของแต่ละท่า
let baking = null;
/** เตรียมภาพทุกท่า ทีละนิดไม่ให้หน้าค้าง */
export function bakeThief() {
  return baking ??= Promise.all([loadBanana(), loadFishArt()]).then(async () => {
    for (const st in SHOTS) for (let i = 0, [n, dur] = SHOTS[st], out = (SHOT[st] = []); i < n; i++) {
      const cv = document.createElement('canvas'); cv.width = BOX.w * BOX.k; cv.height = BOX.h * BOX.k;
      const c = cv.getContext('2d'), t = (i / n) * dur; c.setTransform(BOX.k, 0, 0, BOX.k, BOX.x * BOX.k, BOX.y * BOX.k);
      drawBanana(c, 0, 0, BOX.s, { state: st, st: t, t, shadow: false }); out.push(cv);
      if (i % 6 === 5) await new Promise((r) => setTimeout(r));
    }
  });
}
const lowHang = (o) => o.y + o.h < GROUND_Y - 18;

const touches = (x, y, r, b) => Math.hypot(x - clamp(x, b.x, b.x + b.w), y - clamp(y, b.y, b.y + b.h)) < r;
export const PUFFER_Y = GROUND_Y - 84;

export class FishTrain {
  /** plan = [{ kind: 'puffer' | 'thief', x }] เรียงตามพิกัดสนาม (weekly.fishPlan) */
  constructor(game, { tune = {}, plan = [], sound = (n) => sfx[n]?.() } = {}) {
    this.g = game; this.tune = { ...TRAIN, ...tune }; this.sound = sound; this.plan = plan;
    this.count = 0; this.best = 0; this.lost = 0; this.back = 0; this.f = 0; this.pop = 0;
    this.shown = []; this.loose = []; this.trail = [];
    this.picks = []; this.lead = null; this.thief = null; this.caught = 0; this.ball = null; this.cool = 0; this.rings = [];
    this.jar = { x: PLAYER_X - 60, y: GROUND_Y - 42, rot: 0, rv: 0, sq: 0, hop: 0, n: 0, spill: 0 }; this.drops = [];
  }

  get cx() { return CAT + this.g.player.ox; }
  get midY() { return this.g.player.y - MID; }

  /** โหลเต็มแค่ไหน 0..1 — ช่วงแรกขึ้นไว ยิ่งเยอะยิ่งขึ้นช้า จะได้เห็นว่าเต็มขึ้นตลอดด่าน */
  get full() { return 1 - Math.exp(-this.count / 85); }
  get jarS() { return 0.94 + this.full * 0.24; }
  /** ปากโหลบนจอ */
  get mouth() { const j = this.jar, d = (JAR.mouth - 6) * this.jarS; return [j.x - Math.sin(j.rot) * d, j.y - j.hop + Math.cos(j.rot) * d]; }
  hue(i) { const d = DYES[this.tune.dye]; return d[i % d.length]; }
  kick(v) { this.jar.rv += v; this.jar.sq = 1; }
  splash(n) { const [x, y] = this.mouth; for (let i = 0; i < n; i++) this.drops.push({ x: x + (Math.random() - 0.5) * 16, y, vx: (Math.random() - 0.5) * 3.4, vy: -1.6 - Math.random() * 2.6, r: 1.2 + Math.random() * 1.6, t: 0 }); }
  stepJar(dt) {
    const j = this.jar, d = 92, y = this.trail[Math.min(this.trail.length - 1, Math.round(d / SPEED.run))] - 4 + Math.sin(this.f * 0.07) * 3, was = j.y;
    j.x += (this.cx - d - j.x) * 0.2 * dt; j.y += (Math.min(GROUND_Y - 34 * this.jarS, y) - j.y) * 0.34 * dt;
    j.rv += (clamp((j.y - was) * 0.018, -0.16, 0.16) - j.rot) * 0.1 * dt; j.rv *= 0.88 ** dt; j.rot = clamp(j.rot + j.rv * dt, -0.95, 0.95);
    j.sq = Math.max(0, j.sq - dt / 14); if (j.spill > 0) { j.spill -= dt; j.hop = Math.abs(Math.sin((1 - j.spill / 40) * Math.PI * 2.5)) * 26 * (j.spill / 40); if (j.spill <= 0) j.hop = 0; }
    j.n += (Math.max(Math.min(this.count, 3), this.full * SLOTS.length) - j.n) * 0.12 * dt;
    this.shown = this.shown.filter((s) => {
      s.t += dt; const [mx, my] = this.mouth, k = clamp(s.t / 22), e = ease(k);
      if (k < 1) { s.x = mix(s.x0, mx, e); s.y = mix(s.y0, my - 8, e) - Math.sin(k * Math.PI) * 44; s.rot = mix(0, 1.35, k * k); return true; }
      const z = (s.t - 22) / 5; s.x = mx; s.y = my - 8 + z * 22; s.rot = 1.45; if (z < 1) return true;
      this.jar.sq = Math.max(this.jar.sq, 0.55); this.splash(2); return false;                     // จ๋อม
    });
  }
  stepDrops(dt) { this.drops = this.drops.filter((q) => { q.t += dt; q.x += (q.vx - 1.5) * dt; q.y += q.vy * dt; q.vy += 0.26 * dt; return q.t < 34 && q.y < GROUND_Y; }); }
  drawJar(c) {
    const j = this.jar, n = Math.ceil(j.n - 0.05), f = this.f, loose = 1 - this.full, q = Math.sin(j.sq * Math.PI) * 0.09;
    drawFishJar(c, j.x, j.y - j.hop, this.jarS, { rot: j.rot, sx: 1 + q, sy: 1 - q, fill: this.full, slosh: clamp(-j.rot * 0.7 + j.rv * 1.6, -0.6, 0.6), wave: Math.min(4, Math.abs(j.rv) * 30), t: f, fish: (g) => {
      for (let i = 0; i < n; i++) {
        const [sx, sy] = SLOTS[i], a = 2 + loose * 11, w = 0.035 + (i % 4) * 0.007, u = f * w + i * 2.1, k = clamp(j.n - i), shake = this.jar.spill > 0 ? 3 : 0;
        const x = clamp(sx + Math.sin(u) * a + Math.sin(f * 1.3 + i * 3) * shake, -22, 22), y = sy + Math.sin(u * 1.7 + i) * (1.2 + loose * 4) * (sy < 12 ? 1 : 0.4) + Math.cos(f * 1.1 + i * 2) * shake;
        this.fish(g, x, y, JAR.r * k, Math.sin(u * 2) * 0.12, Math.cos(u) > 0 ? 1 : -1, i, this.hue(i), 1);
      }
    } });
  }

  /** ปลาเข้าโหล n ตัว จากจุดบนจอ (x, y) */
  add(x, y, n = 1, late = 0) {
    const was = this.count; this.count += n; this.best = Math.max(this.best, this.count); this.pop = 14;
    const dye = DYES[this.tune.dye]; this.shown.push({ x, y, x0: x, y0: y, t: -late, ph: Math.random() * TAU, deg: dye[Math.floor(Math.random() * dye.length)] }); this.rings.push({ x, y, t: 0 });
    const m = this.tune.marks.find((v) => was < v && this.count >= v);
    if (m) { this.sound('levelUp'); this.party = 90; this.partyN = m; }
  }
  /** เปลี่ยนสีทั้งฝูงตาม tune.dye */
  redye() { const d = DYES[this.tune.dye]; for (const s of [...this.shown, ...this.loose]) s.deg = d[Math.floor(Math.random() * d.length)]; }
  /** ปลาหลุดจากโหล n ตัว คืนรายการตำแหน่งที่ปากโหลไม่เกิน max จุด */
  drop(n, max) {
    this.count = Math.max(0, this.count - n);
    const out = [], k = Math.min(n, max);
    const [x, y] = this.mouth; for (let i = 0; i < k; i++) out.push({ x, y, deg: this.hue(i) });
    this.kick(-0.16); this.splash(8); return out;
  }

  /** ชน/ตกหลุม: กระเด็นออกบางส่วน ลอยรอข้างหน้า */
  scatter() {
    const T = this.tune; if (!this.count) return;
    const n = Math.min(this.count, Math.max(T.loseMin, Math.round(this.count * T.lose))), from = this.drop(n, T.pieces), spots = this.free(from.length), cam = this.g.camera;
    let left = n;
    from.forEach((p, i) => {
      const q = Math.ceil(left / (from.length - i)); left -= q;
      this.loose.push({ n: q, deg: p.deg, t: -i * 1.2, x0: p.x + cam, y0: p.y, x: spots[i].x, y: spots[i].y, ph: i * 1.7 });
    });
    this.sound('splash'); this.jar.spill = 40; this.kick(0.3); this.splash(12);
  }
  /** จุดโล่งข้างหน้า ไม่ทับสิ่งกีดขวาง หลุม หรือใต้ของแขวน */
  free(n) {
    const { level: L, camera } = this.g, out = [];
    for (let x = camera + CAT + 330, i = 0; out.length < n && i < 90; x += 38, i++) {
      if (L.obstacles.some((o) => !o.smashed && x > o.x - 74 && x < o.x + o.w + 74) || L.pits.some((p) => x > p.x - 40 && x < p.x + p.w + 40)) continue;
      const k = out.length; out.push({ x, y: GROUND_Y - 40 - 58 * Math.abs(Math.sin(k * 0.42)) });
    }
    while (out.length < n) out.push({ x: camera + CAT + 400 + out.length * 40, y: GROUND_Y - 60 });
    return out;
  }

  /** วางปลาปักเป้ารอเก็บ · ไม่บอก x = หาที่โล่งข้างหน้าให้เอง */
  spawnPuffer(at) {
    const { level: L, camera } = this.g;
    for (let x = at ?? camera + VIEW.W + 30, end = x + 900; x < end; x += 30) {
      if (at === undefined && (L.obstacles.some((o) => x > o.x - 130 && x < o.x + o.w + 130) || L.pits.some((p) => x > p.x - 90 && x < p.x + p.w + 90))) continue;
      this.picks.push({ x, y: PUFFER_Y }); return true;
    }
    return false;
  }
  /** ของที่ปักไว้ในแมพโผล่ตามระยะ: ปลาปักเป้ารอก่อนเข้าจอ · ลูกสมุนมาตอนน้องวิ่งถึงจุดนั้น */
  stepPlan() {
    const cam = this.g.camera, here = cam + this.cx;
    this.plan = this.plan.filter((q) => {
      if (q.kind === 'puffer') { if (q.x > cam + VIEW.W + 60) return true; this.spawnPuffer(q.x); return false; }
      return here < q.x || (!this.callThief() && here < q.x + 900);              // ปลายังน้อย หรือตัวก่อนยังอยู่ = รอได้ครู่หนึ่ง
    });
  }
  /** พักทั้งหมดก่อนมินิเกม/ตอนถึงเส้นชัย: ปลาที่ถูกคว้าหรือลอยค้างอยู่กลับเข้าโหลให้เลย */
  rest() {
    const q = this.thief, cam = this.g.camera; this.ball = null; this.picks = [];
    if (q?.st === 'sneak') this.thief = null;
    else if (q && !['gone', 'tied'].includes(q.st)) { q.loot.forEach((f, i) => this.add(f.x, f.y, i ? 1 : q.n - q.loot.length + 1, i * 3)); this.back += q.n; q.n = 0; q.loot = []; q.say = null; this.go('gone'); }
    this.loose.forEach((f, i) => { this.add((f.px ?? f.x0) - cam, f.py ?? f.y0, f.n, i * 2); this.back += f.n; }); this.loose = [];
  }
  /** มีปลาปักเป้านำอยู่ = พองรับแทน คืน true */
  absorb() {
    if (this.lead?.st !== 'swim') return false;
    const g = this.g, b = g.player.box, x = b.x + g.camera;
    this.lead.st = 'puff'; this.lead.t = 0; this.lead.y0 = this.lead.y; this.lead.x0 = this.lead.x;
    for (const o of g.level.obstacles) if (!o.smashed && o.x < x + b.w + 30 && o.x + o.w > x - 10) g.knockAway(o);
    g.invuln = 60; g.shake = 8; g.particles.burst(x + b.w, b.y + b.h / 2, 16, 'letter', 6);
    this.sound('shield'); this.sound('bounce');
    return true;
  }

  // ── ลูกสมุนแย่งปลา ──
  callThief() {
    if (this.thief || this.count < 3) return false;
    this.thief = { st: 'sneak', t: 0, x: -70, y: GROUND_Y, hop: 0, left: this.tune.chances, loot: [], n: 0, wait: 0, say: null, dir: 1 };
    this.sound('huh'); return true;
  }
  /** ทางข้างหน้าโล่งพอให้หันมายั่วไหม */
  clear(ahead) {
    const { level: L, camera } = this.g, a = camera + this.cx - 30, b = a + ahead;
    return !L.obstacles.some((o) => !o.smashed && o.x < b && o.x + o.w > a) && !L.pits.some((p) => p.x < b && p.x + p.w > a);
  }
  /** ปุ่มปา: 'off' ไม่มีอะไรให้ปา · 'wait' รอจังหวะ · 'ready' ปาได้เลย */
  get aim() { const q = this.thief; if (!q || this.ball || !['run', 'come', 'tease'].includes(q.st)) return 'off'; return q.st === 'tease' && !this.cool ? 'ready' : 'wait'; }
  /** ผู้เล่นกดปา — ตรงจังหวะที่มันหันมายั่ว = โดน · เร็วไป = มันกระโดดหลบ แล้วต้องม้วนไหมใหม่ครู่หนึ่ง */
  toss() {
    if (this.aim === 'off' || this.cool > 0) return false;
    this.ball = { t: 0, hit: this.aim === 'ready', x: this.cx + 30, y: this.midY - 62 }; this.swing = 18; this.sound('swish'); return true;
  }
  stepBall(dt) {
    if (this.cool > 0) this.cool = Math.max(0, this.cool - dt); if (this.swing > 0) this.swing -= dt;
    const b = this.ball, q = this.thief; if (!b) return; b.t += dt; if (!q) { this.ball = null; return; }
    const k = b.t / this.tune.flight, x0 = this.cx + 30, y0 = this.midY - 62, x1 = b.hit ? q.x : q.x + 30, y1 = b.hit ? q.y - 36 : GROUND_Y - 24;
    b.x = mix(x0, x1, k); b.y = mix(y0, y1, k) - Math.sin(Math.min(1, k) * Math.PI) * 20;
    const z = Math.max(0, k - 0.42); b.x0 = mix(x0, x1, z); b.y0 = mix(y0, y1, z) - Math.sin(Math.min(1, z) * Math.PI) * 20;      // ปลายเส้นไหมตามหลังลูกช่วงสั้น ๆ
    if (!b.hit && k > 0.35) q.leap = Math.sin(clamp((k - 0.35) / 1.5) * Math.PI) * 84;                       // กระโดดหลบ
    if (b.hit && k >= 1) { this.ball = null; this.reclaim(); }
    else if (!b.hit && k >= 1.85) { this.ball = null; q.leap = 0; this.cool = this.tune.reload; this.talk(LINES.dodge, 60); }
  }
  /** ได้ปลาคืนทั้งหมด + โบนัส ลูกสมุนติดไหมพรม */
  reclaim() {
    const g = this.g, q = this.thief, n = q.n + this.tune.bonus; this.caught++;
    q.loot.forEach((f, i) => this.add(f.x, f.y, i ? 1 : n - q.loot.length + 1, i * 3)); q.loot = []; this.back += q.n; q.leap = 0;
    g.particles.burst(q.x + g.camera, q.y - 40, 22, 'letter', 7); g.shake = 7; this.sound('smash'); this.sound('missionDone');
    this.talk(LINES.tied, 70); this.go('tied');
  }
  go(st) { this.thief.st = st; this.thief.t = 0; this.thief.x0 = this.thief.x; }
  talk(text, dur = 80) { this.thief.say = { text, t: 0, dur }; }

  stepThief(dt) {
    const q = this.thief, g = this.g, T = this.tune; q.t += dt; if (q.say && (q.say.t += dt) > q.say.dur) q.say = null;
    const near = this.cx + 226, far = this.cx + 330, tail = this.cx - 146;
    if (q.st === 'sneak') { q.dir = 1; q.x = mix(-70, tail, ease(clamp(q.t / 60))); if (q.t >= 60) {
      q.n = Math.min(this.count, Math.max(T.stealMin, Math.round(this.count * T.steal))); q.loot = this.drop(q.n, T.carry).map((p, i) => ({ x: p.x, y: p.y, ph: i, deg: p.deg, t: 0 }));
      this.sound('claw'); this.talk(LINES.grab, 70); this.scare = 46; this.go('pass'); } }
    else if (q.st === 'pass') { const k = clamp(q.t / 62); q.x = mix(q.x0, far, ease(k)); q.leap = Math.sin(clamp(k * 1.25) * Math.PI) * 128; if (k >= 1) { q.leap = 0; this.go('run'); } }
    else if (q.st === 'run') {
      q.dir = 1; q.x += (far + Math.sin(q.t * 0.05) * 16 - q.x) * 0.08 * dt; q.wait += dt;
      if (q.t > 46 && !q.left) { this.talk(LINES.gone, 90); this.sound('sweetHide'); this.go('gone'); this.lost += q.n; }
      else if (q.t > 46 && !this.ball && (q.wait > 150 || this.clear(330))) { q.wait = 0; q.left--; this.go('come'); }
    }
    else if (q.st === 'come') { q.dir = -1; q.x = mix(q.x0, near, ease(clamp(q.t / 26))); if (q.t >= 26) { this.talk(LINES.tease[(T.chances - q.left - 1) % 3], T.tease); this.sound('sweetPeek'); this.go('tease'); } }
    else if (q.st === 'tease') { q.x = near + Math.sin(q.t * 0.16) * 5; if (q.t > T.tease && !this.ball) this.go('run'); }
    else if (q.st === 'gone') { q.dir = 1; q.x += (4 + q.t * 0.12) * dt; if (q.x > VIEW.W + 160) this.thief = null; }
    else if (q.st === 'tied') { q.x -= (q.t < 26 ? 1 : SPEED.run) * dt; if (q.x < -120) this.thief = null; }
    if (!this.thief) return;
    // กระโดดข้ามของ / หมอบลอดของแขวนเอง
    let up = q.leap || 0, duck = 0; const wx = q.x + g.camera;
    if (q.st !== 'tied') for (const o of [...g.level.obstacles, ...g.level.pits.map((p) => ({ ...p, y: GROUND_Y, h: 4 }))]) {
      if (o.smashed || o.x > wx + 200 || o.x + o.w < wx - 200) continue;
      const k = clamp(1 - Math.max(0, Math.abs(wx - o.x - o.w / 2) - o.w * 0.3) / (o.w * 0.35 + 78)), e = Math.sin(k * Math.PI / 2);
      if (lowHang(o)) duck = Math.max(duck, e); else up = Math.max(up, (GROUND_Y - o.y + 34) * e);
    }
    q.hop = up; q.duck = duck; q.y = GROUND_Y - up;
    // ปลาที่ถูกคว้า ลอยเป็นพวงเหนือหัว
    q.loot.forEach((p, i) => {
      p.t += dt;
      const a = (i / Math.max(1, q.loot.length - 1) - 0.5) * 2.3, tx = q.x + Math.sin(a) * 52, ty = q.y - (72 + Math.cos(a) * 34) * (1 - duck * 0.4) + Math.sin(this.f * 0.2 + i) * 2.5;
      p.x += (tx - p.x) * 0.24 * dt; p.y += (ty - p.y) * 0.24 * dt; p.r = a * 0.5;
    });
  }
  /** เอนตัวตอนปา: ง้างหลังนิดหนึ่งแล้วพุ่งไปข้างหน้า (เรียกก่อนวาดน้อง) */
  lean(c) {
    if (!(this.swing > 0)) return;
    const k = 1 - this.swing / 18, x = this.cx, y = this.g.player.y;
    c.translate(x, y); c.rotate(k < 0.25 ? -0.5 * k : 0.2 * Math.sin((k - 0.25) / 0.75 * Math.PI) - 0.12 * (1 - (k - 0.25) / 0.75) ** 3); c.translate(-x, -y);
  }

  step(dt) {
    const g = this.g, p = g.player, cam = g.camera, body = g.bodyRect(cam + p.box.x + p.box.w / 2, p.box.y + p.box.h / 2); this.f += dt;
    this.trail.unshift(this.midY); if (this.trail.length > 60) this.trail.length = 60;
    for (const k of ['pop', 'party', 'scare']) if (this[k] > 0) this[k] -= dt;
    if (!g.mini?.live && !g.weekly?.clearing) this.stepPlan();
    this.stepDrops(dt); this.stepJar(dt);
    // ปลาที่กระเด็นออก
    this.loose = this.loose.filter((q) => {
      if (q.t <= 0) { const [x, y] = this.mouth; q.x0 = x + cam; q.y0 = y; }                // ยังอยู่ในโหล รอเด้งออกทีละตัว
      q.t += dt; const k = clamp(q.t / 34), e = 1 - (1 - k) ** 2; q.px = mix(q.x0, q.x, e); q.py = mix(q.y0, q.y, e) - Math.sin(k * Math.PI) * 70 + (k >= 1 ? Math.sin(this.f * 0.1 + q.ph) * 4 : 0);
      if (k >= 1 && touches(q.px, q.py, 15, body)) { this.add(q.px - cam, q.py, q.n); this.back += q.n; this.sound('fish'); g.particles.burst(q.px, q.py, 7, 'mint', 4.5); return false; }
      if (q.px - cam < -30 && k >= 1) { this.lost += q.n; return false; }
      return true;
    });
    // ปลาปักเป้า
    this.picks = this.picks.filter((a) => {
      const y = a.y + Math.sin(this.f * 0.07) * 6; if (!touches(a.x, y, 24, body)) return a.x > cam - 50;
      g.particles.burst(a.x, y, 18, 'letter', 5);
      if (this.lead) { this.add(a.x - cam, y, this.tune.bonus); this.sound('fish'); }                    // มีอยู่แล้วหนึ่งตัว = ได้ปลาเพิ่มแทน
      else { this.lead = { st: 'swim', t: 0, x: a.x - cam, y }; this.sound('skill'); }
      return false;
    });
    const l = this.lead;
    if (l) {
      l.t += dt;
      if (l.st === 'swim') { l.x += (this.cx + 64 - l.x) * 0.16 * dt; l.y += (this.midY - 30 + Math.sin(this.f * 0.11) * 4 - l.y) * 0.26 * dt; }
      else { const k = clamp((l.t - 26) / 44); const j = ease(clamp(l.t / 6)); l.x = mix(l.x0, this.cx + 52, k ? 1 : j) - k * 150; l.y = mix(l.y0, this.midY - 6, k ? 1 : j) - Math.sin(clamp(k * 0.75) * Math.PI) * 150 - k * 60; if (k >= 1) this.lead = null; }
    }
    if (this.thief) this.stepThief(dt);
    this.stepBall(dt);
    this.rings = this.rings.filter((q) => { q.t += dt; q.x -= SPEED.run * dt * 0.6; return q.t < 16; });
  }

  // ── วาด ──
  /** k = ย้อมสีไปแล้วกี่ส่วน (0 สีเดิม · 1 สีของปลาที่เก็บแล้ว) */
  fish(c, x, y, r, rot = 0, sx = 1, i = 0, deg = 0, k = 0) {
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1) c.scale(sx, 1);
    if (hasArt(k < 0.5 ? 'F1' : 'F2')) drawSlot(c, k < 0.5 ? 'F1' : 'F2', r * 4.3, this.f / 8 + i);
    else if (k < 0.5) drawFish(c, 0, 0, r, this.f, i * 91);                 // สลับสีทันที ไม่จางผสมกัน (ผสมแล้วกลายเป็นปลาเทา)
    else { const s = dyed(deg); c.drawImage(s.cv, -s.w * r / 2, -s.h * r / 2, s.w * r, s.h * r); }
    c.restore();
  }
  /** ปลาในด่านที่ยังไม่ได้เก็บ — ใช้ภาพจริงจากนักวาดเมื่อมีแล้ว · false = ให้เกมวาดแบบเดิม */
  drawFree(c, list) {
    if (!hasArt('F1')) return false;
    const cam = this.g.camera; for (const q of list) { const x = q.x - cam; if (!q.got && x > -30 && x < VIEW.W + 30) this.fish(c, x, q.y + Math.sin(this.f * 0.06 + q.x * 0.02) * 2, q.r); }
    return true;
  }
  /** ชั้นหลังตัวน้อง (โหล ของรอเก็บ ลูกสมุน) */
  draw(c) {
    const cam = this.g.camera, f = this.f;
    for (const q of this.loose) {
      const x = (q.px ?? q.x0) - cam, y = q.py ?? q.y0; if (x > VIEW.W + 40 || q.t <= 0) continue;
      pickupAura(c, x, y, 15, 'rgba(255,244,170,A)', f, q.ph);
      this.fish(c, x, y, q.n > 1 ? 12.5 : 11, Math.sin(f * 0.3 + q.ph) * 0.16, Math.sin(f * 0.08 + q.ph) > 0 ? 1 : -1, q.ph, q.deg, 1 - clamp((q.t - 4) / 16));
    }
    for (const a of this.picks) { const x = a.x - cam, y = a.y + Math.sin(f * 0.07) * 6; if (x > VIEW.W + 40) continue; pickupAura(c, x, y, 25, 'rgba(255,196,96,A)', f); drawPuffer(c, x, y, 18, { t: f }); }
    const fly = () => { for (let i = this.shown.length - 1; i >= 0; i--) { const s = this.shown[i]; this.fish(c, s.x, s.y, s.t < 26 ? mix(12, R, s.t / 26) * (1 + Math.sin(clamp(s.t / 14) * Math.PI) * 0.3) : R, s.rot, 1, i, s.deg, clamp((s.t - 3) / 8)); } };
    fly(); this.drawJar(c);
    for (const q of this.drops) { c.save(); c.globalAlpha *= 1 - q.t / 34; c.fillStyle = '#BFEFFF'; c.strokeStyle = '#6FBFE6'; c.lineWidth = 0.8; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    // เพิ่งเก็บได้: วงแสงขาวแผ่ออกตอนเปลี่ยนสี
    for (const q of this.rings) { const k = q.t / 16; c.save(); c.globalAlpha *= 1 - k; c.strokeStyle = '#FFFFFF'; c.lineWidth = 3 * (1 - k) + 0.6; c.beginPath(); c.arc(q.x, q.y, 9 + k * 19, 0, TAU); c.stroke(); c.restore(); }
    // ฝูงใหญ่มีฟองและประกายตามหลัง
    const lv = this.tune.marks.filter((m) => this.count >= m).length;
    for (let i = 0; i < lv * 5; i++) {
      const k = (f * 0.012 + i * 0.37) % 1, s = { x: this.jar.x + ((i * 17) % 50) - 25, y: this.mouth[1] + 12 };
      const x = s.x - k * 34, y = s.y - 8 - k * 26, a = Math.sin(k * Math.PI);
      c.save(); c.globalAlpha *= a * 0.85; c.translate(x, y);
      if (i % 2 && lv > 1) { c.fillStyle = lv > 2 ? '#FFD75E' : '#FFF6B8'; c.beginPath(); for (let j = 0; j < 8; j++) { const q = j / 8 * TAU, m = j % 2 ? 1.5 : 5; c.lineTo(Math.cos(q) * m, Math.sin(q) * m); } c.fill(); }
      else { c.strokeStyle = '#F4FFFF'; c.fillStyle = 'rgba(210,250,255,.4)'; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 2 + (i % 3) * 1.1, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
    }
    if (this.lead) { const l = this.lead, puff = l.st === 'puff' ? clamp(l.t / 5) * (1 - clamp((l.t - 24) / 12)) : 0, out = l.st === 'puff' ? clamp((l.t - 26) / 44) : 0; if (l.st === 'swim' || out) drawPuffer(c, l.x, l.y, 13, { t: f, puff, rot: -out * 9, dizzy: out > 0, alpha: 1 - clamp((out - 0.7) / 0.3) }); }
    this.drawThief(c);
  }
  drawThief(c) {
    const q = this.thief; if (!q) return;
    const st = q.st === 'tease' ? 'taunt' : q.st === 'tied' ? 'dizzy' : q.hop > 14 ? 'tpose' : 'walk', t = (this.f / 60) * (st === 'walk' ? 2.2 : 1), [n, dur] = SHOTS[st], art = SHOT[st]?.[Math.floor(((t / dur) % 1) * n)];
    if (q.st === 'tease') pickupAura(c, q.x, q.y - 40, 34, 'rgba(255,232,120,A)', this.f);
    c.fillStyle = `rgba(58,29,11,${0.2 * (1 - clamp(q.hop / 110) * 0.6)})`; c.beginPath(); c.ellipse(q.x, GROUND_Y + 1, 27 * (1 - clamp(q.hop / 110) * 0.4), 3, 0, 0, TAU); c.fill();
    c.save(); c.translate(q.x, q.y); if (q.hop > 14) c.rotate(q.dir * 0.12); if (q.st === 'tied') { c.translate(0, -Math.abs(Math.sin(q.t * 0.24)) * 7); c.rotate(Math.sin(q.t * 0.34) * 0.1); } c.scale(1, 1 - (q.duck || 0) * 0.42);
    c.scale(q.dir, 1); if (hasArt(THIEF[st])) { c.translate(0, -54); drawSlot(c, THIEF[st], 108, t * 8); c.translate(0, 54); } else if (art) c.drawImage(art, -BOX.x, -BOX.y, BOX.w, BOX.h);
    if (q.st === 'tied' && !hasArt(THIEF.dizzy)) drawYarnWrap(c, 0, -19, 24, 14, clamp(q.t / 12), this.f);
    c.restore();
    q.loot.forEach((p, i) => this.fish(c, p.x, p.y, R, p.r, q.dir, i, p.deg, 1 - clamp(p.t / 14)));
  }
  /** ชั้นหน้าตัวน้อง (ปลาปักเป้าตอนพอง กล่องคำพูด ตกใจ) */
  drawFront(c) {
    const l = this.lead;
    if (l?.st === 'puff' && l.t < 26) drawPuffer(c, l.x, l.y, 13, { t: this.f, puff: clamp(l.t / 5) * (1 - clamp((l.t - 20) / 6) * 0.4) * (1 + Math.sin(l.t * 0.9) * 0.05) });
    // ไหมพรม: ถือรอเหนือหัวตอนมีลูกสมุน → ลอยไปหามันพร้อมเส้นลากตาม
    const aim = this.aim, b = this.ball;
    if (b) { if (b.t > 2) drawYarnString(c, b.x0, b.y0, b.x, b.y, this.f); drawYarnBall(c, b.x, b.y, 12.5, b.t * 0.55); }
    else if (aim !== 'off') { const k = 1 - this.cool / this.tune.reload, x = this.cx + 30, y = this.midY - 62 + Math.sin(this.f * 0.14) * 3; if (aim === 'ready') pickupAura(c, x, y, 17, 'rgba(255,150,200,A)', this.f * 2); drawYarnBall(c, x, y, 12 * mix(0.35, 1, k), this.f * (this.cool ? 0.3 : 0.04)); }
    // เกมบอกจังหวะ: ตอนรอ (ครั้งแรก ๆ) กับตอนปาได้
    const cue = aim === 'ready' ? 'ปาเลย!' : aim === 'wait' && !this.cool && !this.caught ? 'รอมันหันมาก่อน' : '';
    if (cue) { const now = aim === 'ready'; c.save(); c.translate(this.cx + 30, Math.max(118, this.midY - 98)); if (now) { const z = 1 + Math.sin(this.f * 0.3) * 0.045; c.scale(z, z); } jelly(c, now ? 104 : 158, now ? 38 : 32, now ? 'gold' : 'plum'); label(c, cue, now ? 20 : 15, now ? '#6B3208' : '#FFFFFF', now ? 'rgba(255,255,255,.6)' : 'rgba(60,20,80,.5)'); c.restore(); }
    if (this.scare > 0) drawScared(c, this.cx + 22, this.g.player.y - 98, this.f, clamp(this.scare / 12));
    const q = this.thief, s = q?.say; if (!s) return;
    const w = cloudWidth(c, s.text) / 2, k = clamp(s.t / 9) * clamp((s.dur - s.t) / 8), tx = q.x, ty = q.y - (q.loot.length ? 118 : 78), high = ty < 176;      // ลอยสูง = กล่องไปอยู่ข้าง ๆ ไม่ทับแถบหัวใจ
    drawCloudTalk(c, { text: s.text, x: clamp(high ? tx + w + 70 : tx + w - 18, w + 12, VIEW.W - w - 190), y: high ? Math.max(150, ty + 10) : ty - 48, tx: high ? tx + 34 : tx, ty: high ? Math.max(156, q.y - 50) : ty, k: ease(k), tone: 'tree', t: this.f });
  }
}
