/**
 * โหลเก็บปลาของโหมดผจญภัยประจำสัปดาห์ (ผู้ใช้เลือก 29 ธ.ค. 2026) — ใช้ทั้งในเกม (Game.fish) และหน้าทดลอง fish-lab.html
 *   ของกินทุกอย่างเป็นปลาชนิดเดียว เก็บแล้วมีออร่าเรืองรอบตัว ลอยเข้าโหลแก้วที่อยู่มุมซ้ายบนของจอ (ผู้ใช้ย้ายขึ้นไป 30 ธ.ค. เดิมลอยตามหลังน้อง)
 *   ชน/ตกหลุม = โหลเขย่า ปลาบางส่วนกระเด็นออก ออร่าหาย ลอยรอในฟองอากาศข้างหน้าให้เก็บคืน
 *   ปลาปักเป้า = พองรับการชนแทน 1 ครั้ง
 *   ลูกสมุนกล้วย = กระโดดเกาะโหลที่มุมจอ แล้วยกโหลข้ามหัวน้องไปไว้ข้างหน้า (pull) → ล้วงปลา (dip) → ปีนขึ้นยืนบนโหล หย่อนลงถุง (bag) → มัดปากถุง (tie) → ถีบโหลกลับมุมจอ แบกถุงกระโดดหนี (pass, run)
 *     ล้วงจนถึงมัดอยู่ที่ SPOT (ขวาบนเหนือหัวน้อง) ทั้งหมด — ผู้ใช้กำหนด 31 ธ.ค.: ฝั่งซ้ายของจอมือถือโดน Dynamic Island บัง ห้ามย้ายกลับไปล้วงข้างหลังน้อง
 *     แล้วหันมายั่วเป็นช่วง ๆ (come, tease) ตอนนั้นเกมบอกให้ปา ผู้เล่นกดปาไหมพรมเอง
 *     ปาโดน = เส้นไหมหมุนพันตัว (wrap) → ฝุ่นก้อนเมฆ → โดนมัด (tied) ถุงปลิวหลุดมือ (sack) รั่ว ขาด ปลากลับเข้าโหล
 *   ลูกสมุนป่วนของแต่ละด่าน = stage.foe (weekly-boss.js): ไม่ระบุ = กล้วยแย่งปลา · 'blossom' = เจ้าปลีกล้วยวางกับดัก (blossom-mage.js) · 'flyer' = เจ้ากล้วยจอมบิน (leaf-flyer.js) · 'guard' = เจ้ากล้วยยาม (horn-guard.js)
 *   มินิเกมกลางด่าน = พักทั้งหมด (rest) ปลาที่ค้างอยู่ข้างนอกกลับเข้าโหลให้เลย
 * พิกัด: โหล/ลูกสมุน = จอ · ปลาที่กระเด็นกับปลาปักเป้าที่รอเก็บ = โลก (+ camera)
 * ภาพทั้งหมดมาจากไฟล์ SVG ของผู้ใช้ใน render/fish-art/ (เรียก loadFishArt() ให้เสร็จก่อนสร้าง FishTrain)
 */
import { BODY, GROUND_Y, PLAYER_X, SPEED, VIEW } from './config.js';
import { GOT_FRAMES, glowMote, gotSparkle, pickupAura } from './render/entities.js';
import { drawGoldFish, fishGlow, loadFishSkin } from './render/gold-fish.js';
import { drawFishThief, thiefHand } from './render/fish-thief.js';
import { drawFishBag, overBagLip, TEAR } from './render/fish-bag.js';
import { DUST_FULL, DUST_LEN, drawDustCloud } from './render/dust-cloud.js';
import { sfx } from './audio.js';
import { drawPuffer } from './render/puffer.js';
import { drawGuardBurst, drawGuardian, drawGuardShield } from './render/guardian-aura.js';
import { clipMouth, drawFishJar, FISH_R, jarMouth, SLOTS } from './render/fish-jar.js';
import { getFishSkin, loadJarSkin } from './weekly-save.js';
import { COIL_START, drawYarnBall, drawYarnCoil, drawYarnString } from './render/yarn.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';
import { drawScared } from './run-extras.js';
import { wayAt } from './minion-path.js';
import { BlossomMage } from './blossom-mage.js';
import { LeafFlyer } from './leaf-flyer.js';
import { HornGuard } from './horn-guard.js';
import { blossomReady, loadBlossom } from './render/blossom-mage.js';
import { flyerReady, loadFlyer } from './render/leaf-flyer.js';
import { guardReady, loadGuard } from './render/horn-guard.js';
import { loadPost, postReady } from './render/castle-post.js';

/** ลูกสมุนป่วนที่มีระบบของตัวเอง (stage.foe) — ต้องมี step() คืน true ตอนจบ, draw, drawFront, rest, face · drawBack = ของชิ้นใหญ่หลังสิ่งกีดขวาง (มีก็ได้) */
const FOES = { blossom: { Unit: BlossomMage, ready: blossomReady, load: loadBlossom }, flyer: { Unit: LeafFlyer, ready: flyerReady, load: loadFlyer }, guard: { Unit: HornGuard, ready: () => guardReady() && postReady(), load: () => Promise.all([loadGuard(), loadPost()]) } };
import { jelly, label } from './render/mini-banner.js';
import { jarHome, LEFT_S } from './render/hud.js';
import { coverExt } from './render/cover-ext.js';

export const TRAIN = {
  lose: 0.3,          // ชนหนึ่งครั้งปลากระเด็นออกกี่ส่วนของทั้งโหล
  loseMin: 4, pieces: 14,
  steal: 0.2,         // ลูกสมุนคว้าไปกี่ส่วน
  stealMin: 5, carry: 6,
  chances: 3,         // หันมายั่วกี่รอบก่อนหนีไป
  tease: 58,          // ยั่วค้างอยู่ใกล้ตัวกี่เฟรม (= ช่วงที่ปาโดน)
  bonus: 5,           // ปาโดน = ได้ปลาเพิ่ม
  marks: [50, 150, 300],
  flight: 15, reload: 46,
};
/** จังหวะตอนลูกสมุนขโมย/โดนมัด (เฟรม 60 = 1 วินาที) */
const ACT = { sneak: 78, grab: 30, pull: 74, dip: 58, open: 24, each: 9, fall: 15, tie: 34, pass: 50, wrap: 56, leak: 20, burst: 38 };
const SPOT = { dip: [147, 180], bag: [116, 194] };          // ที่ของโหลตอนล้วง / ตอนมันยืนบนโหล: x จากกลางตัวน้อง, y บนฉาก
const TS = 1.06, BAG_IN = 6.4;          // ขนาดลูกสมุน · ขนาดปลาในถุง
const TOP_S = { star: 1.32, cat: 1.2, moon: 1.12, rainbow: 1.14 };          // ขนาดโหลตอนอยู่มุมจอ (แบบที่มีของแต่งยื่นออกมา = ย่อให้ไม่ล้นจอ)
const MOTE_R = 12.5;          // ขนาดดวงออร่าที่ลอยขึ้นโหล — เก็บแล้วเป็นดวงแสงสีตามลายปลา ไม่ใช่ตัวปลา (ผู้ใช้ 30 ธ.ค.)
const FLYIN = 32, FLUNG = 42;          // เฟรมที่ปลาลอยเข้าโหล · ปลากระเด็นจากโหลลงมาถึงที่
const UP = ['sneak', 'pull', 'dip'], ON = ['bag', 'tie'];          // ช่วงที่ยังไม่ได้ปลา · ช่วงที่ยืนบนโหล — ทั้งหมดวาดชั้นเดียวกับโหล
const HANDFUL = [[0, 6], [11, 1], [-10, 3], [4, -9], [-7, -9], [15, -10]];          // ปลาทั้งกำมือ เกาะรอบมือ
const CAT = PLAYER_X + BODY.standW / 2, MID = 36, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const FACE = { shock: { eye: 'shocked', mouth: 'shocked' }, sad: { eye: 'crying', mouth: 'sad' }, cross: { eye: 'half', mouth: 'sulky' }, glad: { eye: 'sparkling', mouth: 'happy' } };
const LINES = { grab: 'ปลานี่ของข้า!', tease: ['จับไม่ทันหรอก แบร่!', 'ช้าจังเลย!', 'มาเอาคืนสิ!'], gone: 'ขอบใจนะ ฮ่า ๆ!', dodge: 'พลาด! ฮ่า ๆ', tied: 'ว้าย ติดแหง็ก!' };

const MID_T = 40;          // กลางตัวลูกสมุน

const touches = (x, y, r, b) => Math.hypot(x - clamp(x, b.x, b.x + b.w), y - clamp(y, b.y, b.y + b.h)) < r;
export const PUFFER_Y = GROUND_Y - 84;
const LEAD_AT = [64, -30], PUFF_R = [11, 15, 18];          // ผู้คุ้มครอง: ที่ว่ายเทียบกลางตัวน้อง · รัศมีปลาตอนว่ายนำ / พองรับการชน / รอเก็บ

/** ฟองอากาศหุ้มปลาที่รอเก็บคืน */
function bubble(c, x, y, r, a) {
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = 'rgba(205,244,255,.26)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke();
  c.lineCap = 'round'; c.lineWidth = r * 0.11; c.beginPath(); c.arc(0, 0, r * 0.8, 3.5, 4.3); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.8, 4.62, 4.68); c.stroke(); c.restore();
}

export class FishTrain {
  /** plan = [{ kind: 'puffer' | 'thief', x }] เรียงตามพิกัดสนาม (weekly.fishPlan) */
  constructor(game, { tune = {}, plan = [], skin = loadJarSkin(), fishSkin = getFishSkin(), sound = (n) => sfx[n]?.() } = {}) {
    this.g = game; this.tune = { ...TRAIN, ...tune }; this.sound = sound; this.plan = plan; this.skin = skin; this.setFish(fishSkin); this.kinds = [];          // kinds = ลายของปลาแต่ละที่ในโหล (ใช้ตอนคละลาย)
    this.minion = null; this.foe = game.weekly?.stage?.foe; FOES[this.foe]?.load().catch(() => { /* ภาพมาไม่ถึง = รอบนี้ไม่มีลูกสมุน */ });
    this.count = 0; this.best = 0; this.lost = 0; this.back = 0; this.f = 0; this.pop = 0;
    this.shown = []; this.loose = [];
    this.picks = []; this.lead = null; this.thief = null; this.caught = 0; this.actor = null; this.act = -1; this.ball = null; this.sack = null; this.dust = null; this.cool = 0; this.rings = [];
    // d = โหลถูกยกไปแค่ไหน 0 = อยู่มุมจอ · 1 = ถึงข้างหน้าน้อง (lx ly = ที่ไปถึง ดู SPOT · bob = ยวบตอนมันกระโดดขึ้นเหยียบ)
    this.home = { x: 71, y: 80 }; this.row = 0;
    this.jar = { x: 71, y: 80, d: 0, dv: 0, lx: SPOT.dip[0], ly: SPOT.dip[1], bob: 0, bv: 0, rot: 0, rv: 0, sq: 0, hop: 0, n: 0, spill: 0, sw: 0, sv: 0, go: 0 }; this.drops = [];
  }

  setFish(id) { this.fishSkin = id; loadFishSkin(id).catch(() => { /* ภาพมาไม่ถึง = ใช้ปลาทองไปก่อน */ }); }
  /** ลายของปลาบนทาง — ผูกกับที่อยู่ เก็บแล้วยังเป็นตัวเดิม */
  kindAt(x) { return Math.round(x / 47); }
  /** สีออร่าของปลาตัวนั้น [หลัก, อ่อน] */
  tint(v) { return fishGlow(this.fishSkin, v).tint; }
  get cx() { return CAT + this.g.player.ox; }
  get midY() { return this.g.player.y - MID; }

  /** โหลเต็มแค่ไหน 0..1 — ช่วงแรกขึ้นไว ยิ่งเยอะยิ่งขึ้นช้า จะได้เห็นว่าเต็มขึ้นตลอดด่าน */
  get full() { return 1 - Math.exp(-this.count / 85); }
  get lowS() { return 0.54 + this.full * 0.13; }
  get jarS() { return mix((TOP_S[this.skin] ?? TOP_S.star) * LEFT_S, this.lowS, clamp(this.jar.d)); }
  /** ขนาดปลาตอนอยู่ในโหล (บนจอ) */
  get inR() { return FISH_R * this.jarS; }
  /** ปากโหลบนจอ */
  get mouth() { const j = this.jar, d = (jarMouth(this.skin) - 6) * this.jarS; return [j.x - Math.sin(j.rot) * d, j.y - j.hop + Math.cos(j.rot) * d]; }
  kick(v) { this.jar.rv += v; this.jar.sq = 1; }
  splash(n) { const [x, y] = this.mouth; for (let i = 0; i < n; i++) this.drops.push({ x: x + (Math.random() - 0.5) * 12, y, vx: (Math.random() - 0.5) * 2.8, vy: -1.4 - Math.random() * 2.2, r: 1 + Math.random() * 1.2, t: 0, up: true, wind: 1.5 * clamp(this.jar.d) }); }
  stepJar(dt) {
    const j = this.jar, q = this.thief, was = j.y, [tx, ty] = SPOT[ON.includes(q?.st) ? 'bag' : 'dip'];
    if (q && (ON.includes(q.st) || UP.includes(q.st))) { j.lx += (tx - j.lx) * 0.2 * dt; j.ly += (ty - j.ly) * 0.2 * dt; }
    j.bv = (j.bv - j.bob * 0.09 * dt) * 0.86 ** dt; j.bob += j.bv * dt;
    if (q?.st === 'pull') { j.d = this.tug(q.t); j.dv = 0; }          // โดนยกข้ามหัวน้องไป
    else if (q?.st === 'dip' || ON.includes(q?.st)) { j.d += (1 - j.d) * 0.4 * dt; j.dv = 0; }
    else if (j.d || j.dv) {          // ปล่อยแล้ว = เด้งกลับขึ้นไปที่เดิม เลยนิดหนึ่งแล้วนิ่ง
      const up = j.d > 0.04; j.dv = (j.dv - j.d * 0.024 * dt) * 0.83 ** dt; j.d += j.dv * dt;
      if (up && j.d <= 0.04) { j.sq = 1; j.rv += 0.1; this.sound('bounce'); } if (Math.abs(j.d) < 0.002 && Math.abs(j.dv) < 0.002) j.d = j.dv = 0;
    }
    const lift = Math.sin(clamp(j.d) * Math.PI) * 20, away = j.d < 0 ? j.d * 0.3 : j.d;          // โค้งข้ามหัวน้อง · เด้งกลับเลยมุมได้นิดเดียว ไม่หลุดจอ
    j.x = mix(this.home.x, this.cx + j.lx, away); j.y = mix(this.home.y + Math.sin(this.f * 0.05) * 2.2, j.ly + Math.sin(this.f * 0.07) * 3, away) - lift + j.bob * clamp(j.d);
    const hang = q?.st === 'pull' ? -0.24 * (1 - clamp(j.d)) : Math.sin(this.f * 0.034) * 0.045 * (1 - clamp(j.d));          // อยู่เฉย ๆ = โยกเบา ๆ · มีลูกสมุนห้อย = เอียง
    j.rv += (clamp((j.y - was) * 0.018, -0.16, 0.16) + hang - j.rot) * 0.1 * dt; j.rv *= 0.88 ** dt; j.rot = clamp(j.rot + j.rv * dt, -0.95, 0.95);
    j.sv += (-j.rot - j.sw) * 0.07 * dt - (j.y - was) * 0.0016; j.sv *= 0.95 ** dt; j.sw = clamp(j.sw + j.sv * dt, -0.7, 0.7);      // ของห้อยแกว่งตามหลัง
    j.go += (clamp(Math.abs(j.y - was) * 0.22 + (j.spill > 0 ? 1 : 0)) - j.go) * 0.12 * dt;
    j.sq = Math.max(0, j.sq - dt / 14); if (j.spill > 0) { j.spill -= dt; j.hop = Math.abs(Math.sin((1 - j.spill / 40) * Math.PI * 2.5)) * mix(9, 26, clamp(j.d)) * (j.spill / 40); if (j.spill <= 0) j.hop = 0; }
    j.n += (Math.max(Math.min(this.count, 3), this.full * SLOTS.length) - j.n) * 0.12 * dt;
    this.shown = this.shown.filter((s) => {
      s.t += dt; if (s.t > 0) { (s.tail ||= []).unshift(s.x, s.y); s.tail.length = Math.min(s.tail.length, 20); } const [mx, my] = this.mouth, k = clamp(s.t / FLYIN), e = ease(k), z0 = this.jarS / 0.6, y1 = my - 5 * z0;
      if (k < 1) {          // โค้งขึ้นไปหาปากโหล ผ่านหน้าโหลฝั่งขวา ไม่ทับจำนวนปลากับป้ายคอมโบ
        const d = clamp(this.jar.d), cx = mix(mx + 34 * LEFT_S, (s.x0 + mx) / 2, d), cy = mix(my + 72 * LEFT_S, Math.min(s.y0, y1) - 60, d), b = 1 - e;
        s.x = b * b * s.x0 + 2 * b * e * cx + e * e * mx; s.y = b * b * s.y0 + 2 * b * e * cy + e * e * y1; s.rot = mix(-0.7 * Math.sin(k * Math.PI), 1.35, k ** 4); return true;
      }
      const z = (s.t - FLYIN) / 5; s.x = mx; s.y = y1 + z * 14 * z0; s.rot = 1.45; if (z < 1) return true;
      this.jar.sq = Math.max(this.jar.sq, 0.55); this.splash(2); return false;                     // จ๋อม
    });
  }
  stepDrops(dt) { this.drops = this.drops.filter((q) => { q.t += dt; q.x += (q.vx - (q.wind ?? 1.5)) * dt; q.y += q.vy * dt; q.vy += 0.26 * dt; return q.t < 34 && q.y < GROUND_Y; }); }
  drawJar(c) {
    const j = this.jar, n = Math.ceil(j.n - 0.05), f = this.f, loose = 1 - this.full, q = Math.sin(j.sq * Math.PI) * 0.09, base = c.getTransform();
    drawFishJar(c, j.x, j.y - j.hop, this.jarS, { rot: j.rot, sx: 1 + q, sy: 1 - q, skin: this.skin, swing: j.sw, go: j.go, fill: this.full, slosh: clamp(-j.rot * 0.7 + j.rv * 1.6, -0.6, 0.6), wave: Math.min(4, Math.abs(j.rv) * 30), t: f, fish: (g) => {
      for (const body of [false, true]) for (let i = 0; i < n; i++) {          // ออร่าทุกตัวก่อน แล้วค่อยตัวปลา ตัวหน้าจะได้ไม่ทำให้ตัวหลังขุ่น
        const [sx, sy] = SLOTS[i], a = 2 + loose * 11, w = 0.035 + (i % 4) * 0.007, u = f * w + i * 2.1, k = clamp(j.n - i), shake = this.jar.spill > 0 ? 3 : this.thief?.st === 'dip' ? 2 : 0;
        const x = clamp(sx + Math.sin(u) * a + Math.sin(f * 1.3 + i * 3) * shake, -22, 22), y = sy + Math.sin(u * 1.7 + i) * (1.2 + loose * 4) * (sy < 12 ? 1 : 0.4) + Math.cos(f * 1.1 + i * 2) * shake;
        this.fish(g, x, y, FISH_R * k, Math.sin(u * 2) * 0.12, Math.cos(u) > 0 ? 1 : -1, i, body ? 0 : 0.7, body, this.kinds[i] ?? i);
      }
      if (this.thief?.st === 'dip') { g.save(); g.setTransform(base); g.globalAlpha *= 0.5; this.paintThief(g, 'reach', { only: ['armF'] }); g.restore(); }          // มือที่จุ่มอยู่ในน้ำ
    } });
    if (this.thief?.st === 'dip') { const y = j.y - j.hop, z = this.jarS; c.save(); c.translate(j.x, y); c.rotate(j.rot); c.scale(z, z); clipMouth(c, this.skin); c.setTransform(base); this.paintThief(c, 'reach', { only: ['armF'] }); c.restore(); }          // แขนส่วนที่ยังอยู่เหนือปากโหล
  }

  /** ปลาเข้าโหล n ตัว จากจุดบนจอ (x, y) */
  add(x, y, n = 1, late = 0, v = this.count) {
    const was = this.count; this.count += n; this.best = Math.max(this.best, this.count); this.pop = 14;
    this.kinds[was % SLOTS.length] = v; this.shown.push({ v, x, y, x0: x, y0: y, t: -late, ph: Math.random() * TAU }); if (this.rings.length < 24) this.rings.push({ x: x + this.g.camera, y, t: 0, v });          // แสงแตกตรงที่เก็บได้ (พิกัดโลก)
    const m = this.tune.marks.find((v) => was < v && this.count >= v);
    if (m) { this.sound('levelUp'); this.party = 90; this.partyN = m; }
  }
  /** ปลาหลุดจากโหล n ตัว คืนรายการตำแหน่งที่ปากโหลไม่เกิน max จุด */
  drop(n, max) {
    this.count = Math.max(0, this.count - n);
    const out = [], k = Math.min(n, max);
    const [x, y] = this.mouth; for (let i = 0; i < k; i++) out.push({ x, y });
    this.kick(-0.16); this.splash(8); return out;
  }

  /** ชน/ตกหลุม: กระเด็นออกบางส่วน ลอยรอข้างหน้า */
  scatter() {
    const T = this.tune; if (!this.count) return;
    const n = Math.min(this.count, Math.max(T.loseMin, Math.round(this.count * T.lose))), from = this.drop(n, T.pieces), spots = this.free(from.length), cam = this.g.camera;
    let left = n;
    from.forEach((p, i) => {
      const q = Math.ceil(left / (from.length - i)); left -= q;
      this.loose.push({ n: q, t: -i * 1.2, x0: p.x + cam, y0: p.y, x: spots[i].x, y: spots[i].y, ph: i * 1.7, v: this.kinds[i] ?? i });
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
      return here < q.x || (!this.callFoe() && here < q.x + 900);              // ปลายังน้อย หรือตัวก่อนยังอยู่ = รอได้ครู่หนึ่ง
    });
  }
  /** พักทั้งหมดก่อนมินิเกม/ตอนถึงเส้นชัย: ปลาที่ถูกคว้าหรือลอยค้างอยู่กลับเข้าโหลให้เลย */
  rest() {
    const q = this.thief, cam = this.g.camera; this.minion?.rest(); this.ball = null; this.picks = []; if (this.sack) this.burst(true);
    if (UP.includes(q?.st)) this.thief = null;
    else if (q?.st === 'wrap') this.knot(true);
    else if (q && !['gone', 'tied'].includes(q.st)) { this.repay(q.loot, q.n, ...this.bagAt); q.n = 0; q.loot = []; q.say = null; this.go('gone'); }
    this.loose.forEach((f, i) => { this.add((f.px ?? f.x0) - cam, f.py ?? f.y0, f.n, i * 2, f.v); this.back += f.n; }); this.loose = [];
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
  /** หน้าน้องตอนเจอลูกสมุน: ตกใจตอนโดนคว้า → เสียดาย → เคืองตอนมันยั่ว → ยิ้มตอนได้คืน · มันหนีไปได้ = เศร้า */
  get face() {
    if (this.minion) return FACE[this.minion.face] || null;
    const q = this.thief; if (!q || UP.includes(q.st)) return null;
    if (q.st === 'bag') return FACE.shock;
    if (['tie', 'pass'].includes(q.st) || q.st === 'run' && q.left === this.tune.chances) return FACE.sad;
    if (q.st === 'wrap') return FACE.glad;
    if (q.st === 'tied') return q.t < 80 ? FACE.glad : null;
    return q.st === 'gone' ? FACE.sad : FACE.cross;
  }
  /** ตัววาดท่าถือ/ปาไหมพรมของน้อง (actor = { release, len, hand, paint }) — ตอนนี้มีเฉพาะภาพตัวอย่างในหน้าทดลอง · หมอบ ลอยตัว หรือเพิ่งปาพลาด = ท่าปกติ */
  get acting() { const p = this.g.player; return !!this.actor && !p.sliding && (this.act >= 0 || p.onGround && this.aim !== 'off' && !this.cool); }
  get catOpt() { return { face: this.face, ...(this.acting ? { key: this.act + '|' + this.f, paint: (c, x, y, s) => this.actor.paint(c, x, y, this.act < 0 ? null : this.act, this.f) } : null) }; }
  /** ทิศที่ลูกสมุนมองหน้าน้อง */
  get stare() { const q = this.thief, x = this.cx + 8 - q.x, y = this.midY - 26 - (q.y - 42), d = Math.hypot(x, y) || 1, k = Math.min(1, d / 30); return [x / d * k, y / d * k]; }
  /** ลูกสมุนป่วนประจำด่านออกมา · คืน false = ยังออกไม่ได้ */
  callFoe() { return FOES[this.foe] ? this.callMinion() : this.callThief(); }
  /** โลกช้าลงเท่าไหร่เพราะมีตัวมาเกาะน้อง (1 = ปกติ) */
  get slowK() { return this.minion?.slowK ?? 1; }
  callMinion() { const F = FOES[this.foe]; if (!F || this.minion || this.thief || !F.ready()) return false; this.minion = new F.Unit(this); return true; }
  callThief() {
    if (this.minion || this.thief || this.count < 3) return false;
    this.thief = { st: 'sneak', t: 0, born: Math.round(this.f), x: -70, y: GROUND_Y, hop: 0, left: this.tune.chances, loot: [], n: 0, br: 0.35, bv: 0, wait: 0, say: null, dir: 1 };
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
    const a = this.actor; this.ball = { t: a ? -a.release : 0, hit: this.aim === 'ready', x: this.cx + 30, y: this.midY - 62 }; if (a) this.act = 0; else { this.swing = 18; this.sound('swish'); } return true;
  }
  stepBall(dt) {
    if (this.cool > 0) this.cool = Math.max(0, this.cool - dt); if (this.swing > 0) this.swing -= dt; if (this.act >= 0 && (this.act += dt) >= (this.actor?.len ?? 0)) this.act = -1;
    const b = this.ball, q = this.thief; if (!b) return; const held = b.t < 0; b.t += dt; if (b.t < 0) return; if (held) this.sound('swish'); if (!q) { this.ball = null; return; }
    const k = b.t / this.tune.flight, [hx, hy] = this.actor?.hand ?? [30, -62 - MID], x0 = this.cx + hx, y0 = this.g.player.y + hy, x1 = b.hit ? q.x + COIL_START[0] : q.x + 30, y1 = b.hit ? q.y - MID_T + COIL_START[1] : GROUND_Y - 24;
    b.x = mix(x0, x1, k); b.y = mix(y0, y1, k) - Math.sin(Math.min(1, k) * Math.PI) * 20;
    const z = Math.max(0, k - 0.42); b.x0 = mix(x0, x1, z); b.y0 = mix(y0, y1, z) - Math.sin(Math.min(1, z) * Math.PI) * 20;      // ปลายเส้นไหมตามหลังลูกช่วงสั้น ๆ
    if (!b.hit && k > 0.35) q.leap = Math.sin(clamp((k - 0.35) / 1.5) * Math.PI) * 84;                       // กระโดดหลบ
    if (b.hit && k >= 1) { this.ball = null; this.reclaim(); }
    else if (!b.hit && k >= 1.85) { this.ball = null; q.leap = 0; this.cool = this.tune.reload; this.talk(LINES.dodge, 60); }
  }
  /** ปาโดน: เส้นไหมเริ่มหมุนพันรอบตัว */
  reclaim() { const q = this.thief; this.caught++; q.say = null; q.h0 = q.hop; this.g.shake = 3; this.sound('shield'); this.go('wrap'); }
  /** พันเสร็จ: โดนมัด ถุงปลิวหลุดมือ · now = คืนปลาทันที (กำลังจะเข้ามินิเกม/เส้นชัย) */
  knot(now = false) {
    const q = this.thief, [x, y] = this.bagAt; q.h0 = q.hop; this.go('tied');
    this.sack = { st: 'fly', t: 0, x, y: y - 6, vx: -4.5, vy: -5.9, rot: q.br * q.dir, r0: q.br * q.dir, dir: q.dir, loot: q.loot, n: q.n }; q.loot = []; q.n = 0;
    if (now) this.burst(true); else this.sound('swish');
  }
  /** กลางท้องถุงบนจอ ตอนลูกสมุนแบกอยู่ */
  get bagAt() { const q = this.thief; return [q.x - q.dir * 52, q.y - 46]; }
  /** คืนปลาเข้าโหล n ตัว จากจุด (x, y) */
  repay(loot, n, x, y, extra = 0) { const all = n + extra, m = Math.max(1, loot.length); for (let i = 0; i < m && all; i++) this.add(x + (i % 3 - 1) * 11, y + ((i >> 1) % 2) * 9 - 4, i ? 1 : all - m + 1, i * 4, loot[i]?.v); this.back += n; }
  /** ถุงขาด: น้ำแตก ปลากลับโหล + โบนัส */
  burst(quiet = false) {
    const k = this.sack; if (!k || k.st === 'torn') return; const lit = this.tint(k.loot[0]?.v ?? 0)[1]; this.repay(k.loot, k.n, k.x, k.y, this.tune.bonus); k.loot = []; k.st = 'torn'; k.t = 0; k.vy = -2.4; if (quiet) return;
    for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 1.2 + Math.random() * 3.2; this.drops.push({ x: k.x + Math.cos(a) * 14, y: k.y + Math.sin(a) * 10, vx: Math.cos(a) * v + 1, vy: Math.sin(a) * v - 1.8, r: 1.4 + Math.random() * 2.2, t: 0 }); }
    this.g.particles.burst(k.x + this.g.camera, k.y, 16, 'goldfish', 5.5, lit); this.g.shake = 5; this.sound('splash'); this.sound('missionDone');
  }
  stepSack(dt) {
    const k = this.sack; if (!k) return; k.t += dt;
    if (!k.said && k.st === 'fly' && k.t > 19) { k.said = true; if (this.thief?.st === 'tied') this.talk(LINES.tied, 66); }          // รอถุงลอยผ่านหัวไปก่อน กล่องคำพูดจะได้ไม่บัง
    if (k.st === 'torn') { k.vy = Math.min(1.9, k.vy + 0.13 * dt); k.x += (-3.4 + Math.sin(k.t * 0.13) * 2.2) * dt; k.y = Math.min(GROUND_Y - 13, k.y + k.vy * dt); k.rot += (Math.sin(k.t * 0.13) * 0.42 - k.rot) * 0.07 * dt; if (k.y >= GROUND_Y - 13) k.x -= 3 * dt; if (k.x < -70) this.sack = null; return; }
    k.vy += 0.2 * dt; k.x += k.vx * dt; k.y += k.vy * dt; const u = clamp(k.t / ACT.burst); k.rot = k.r0 - (1 - (1 - u) ** 2) * TAU * k.dir * -1;          // ตีลังกาหนึ่งรอบแล้วค่อย ๆ หยุด
    if (k.t > ACT.leak) { const [tx, ty] = TEAR, c = Math.cos(k.rot * k.dir), s = Math.sin(k.rot * k.dir), ox = (tx * c - ty * s) * k.dir, oy = tx * s + ty * c, x = k.x + ox, y = k.y + oy; if (this.drops.length < 80) for (let i = 0; i < 2; i++) this.drops.push({ x, y, vx: 1.5 + ox * 0.1 + Math.random() * 0.9, vy: oy * 0.1 - 0.4 + Math.random() * 0.8, r: 1.4 + Math.random() * 1.9, t: 0 }); }
    if (k.t >= ACT.burst) this.burst();
  }
  /** โหลโดนยกไปแค่ไหนตามเวลา: เกาะแล้วยวบ → โยกดึงสองที → หลุดจากมุม ลอยโค้งข้ามหัวน้องไปหยุดข้างหน้า เลยไปนิดแล้วกลับ */
  tug(t) {
    const g = ACT.grab; if (t < g) return 0.02 * ease(clamp(t / 6)) + 0.022 * Math.abs(Math.sin(clamp((t - 6) / (g - 6)) * TAU));
    const k = clamp((t - g) / 32); return k < 1 ? mix(0.02, 1, ease(k)) : 1 + Math.sin(clamp((t - g - 32) / 12) * Math.PI) * 0.03;
  }
  /** จุดที่ลูกสมุนเกาะโหล: ข้างซ้ายล่างตอนโหลอยู่มุมจอ → ปีนขึ้นมาเกาะปากโหลระหว่างยกไปข้างหน้า */
  get cling() {
    const j = this.jar, k = ease(clamp(j.d)), [mx, my] = this.mouth, [rx, ry] = thiefHand('reach', TS), s = this.jarS;
    return [mix(j.x - 25 * s, mx + 1 - rx, k), mix(j.y + 45 * s, my + 8 - ry, k)];
  }
  go(st) { this.thief.st = st; this.thief.t = 0; this.thief.x0 = this.thief.x; }
  talk(text, dur = 80) { this.thief.say = { text, t: 0, dur }; }

  stepThief(dt) {
    const q = this.thief, g = this.g, T = this.tune; q.t += dt; if (q.say && (q.say.t += dt) > q.say.dur) q.say = null;
    const near = this.cx + 226, far = this.cx + 330, [hx, hy] = this.cling, hh = GROUND_Y - hy;          // hx, hh = ที่เกาะโหล
    const [jx, jy] = this.mouth, bx = jx + 13, bh = GROUND_Y - jy - 1;          // ที่ยืนหย่อนปลาลงถุง = บนปากโหล (ถุงห้อยข้างขวา)
    if (q.st === 'sneak') {          // ย่องเข้ามาใต้โหล ย่อตัว แล้วกระโดดขึ้นไปเกาะ
      const k = clamp(q.t / ACT.sneak), run = ease(clamp(k / 0.56)), up = clamp((k - 0.68) / 0.32); q.dir = 1; q.x = mix(-70, hx, run); q.squat = Math.sin(clamp((k - 0.52) / 0.2) * Math.PI); q.leap = hh * Math.sin(up * Math.PI / 2) + Math.sin(up * Math.PI) * 12;
      if (k >= 1) { q.squat = 0; this.kick(-0.2); this.splash(6); this.sound('claw'); this.go('pull'); }
    }
    else if (q.st === 'pull') {
      q.x = hx; q.leap = hh; q.shake = Math.abs(Math.sin(q.t * 0.5)); if (q.t > ACT.grab && !q.fell) { q.fell = true; this.sound('swish'); }
      if (q.t > ACT.grab + 32 && !q.hit) { q.hit = true; this.kick(0.22); this.splash(10); this.sound('splash'); g.shake = Math.max(g.shake, 3); }
      if (q.t >= ACT.pull) { q.shake = 0; this.go('dip'); }
    }
    else if (q.st === 'dip') {
      q.x = hx; q.leap = hh; if ((q.scoop = (q.scoop || 0) + dt) > 13) { q.scoop = 0; this.kick(Math.sin(q.t) * 0.07); this.splash(3); }
      if (q.t >= ACT.dip) {
        q.n = Math.min(this.count, Math.max(T.stealMin, Math.round(this.count * T.steal))); q.loot = this.drop(q.n, T.carry).map((p, i) => ({ x: p.x, y: p.y, ph: i, t: -i * 1.5, v: this.kinds[i] ?? i }));
        this.sound('splash'); this.talk(LINES.grab, 74); q.say.t = -14; this.scare = 46; q.h0 = hh; this.go('bag');
      }
    }
    else if (q.st === 'bag') {
      q.full = (q.full || 0) + ((q.loot.filter((p) => p.in).length / Math.max(1, q.loot.length)) - (q.full || 0)) * 0.12 * dt;
      const k = ease(clamp(q.t / 15)), [ax, ay] = thiefHand('raise', TS), last = ACT.open + (q.loot.length - 1) * ACT.each; q.x = mix(q.x0, bx, k); q.leap = mix(q.h0, bh, k) + Math.sin(k * Math.PI) * 26; q.shake = 0; if (k >= 1 && !q.on) { q.on = true; this.jar.bv = 2.6; this.jar.sq = 1; this.splash(4); }          // ลงเหยียบ โหลยวบ q.pop = Math.max(0, (q.pop || 0) - dt / 10);
      const hand = [q.x + ax, GROUND_Y - Math.max(q.leap, q.hop) + ay], [lx, ly] = this.lip;
      q.loot.forEach((p, i) => {
        p.t += dt; const u = (q.t - ACT.open - i * ACT.each) / ACT.fall; if (p.in) return;
        if (u < 0) { const [ox, oy] = HANDFUL[i % HANDFUL.length]; if (p.t > 0) { p.x += (hand[0] + ox - p.x) * 0.3 * dt; p.y += (hand[1] + oy - p.y) * 0.3 * dt; } p.r = Math.sin(this.f * 0.5 + i * 2) * 0.3 + ox * 0.03; p.fx = p.x; p.fy = p.y; return; }
        if (u < 0.6) q.shake = u / 0.6; p.drop = true; p.x = mix(p.fx, lx + (i % 3 - 1) * 6, ease(clamp(u * 1.4))); p.y = mix(p.fy, ly + 22, u * u) - Math.sin(clamp(u * 1.5) * Math.PI) * 9; p.r = u * 1.4;
        if (u >= 1) { p.in = true; q.pop = 1; this.sound('fish'); for (let j = 0; j < 3; j++) this.drops.push({ x: lx + (Math.random() - 0.5) * 16, y: ly, vx: (Math.random() - 0.5) * 2.4 + 1, vy: -1.2 - Math.random() * 1.6, r: 1 + Math.random(), t: 0 }); }
      });
      if (q.t > last + ACT.fall + 7) { q.loot.forEach((p) => { p.in = true; }); this.go('tie'); }
    }
    else if (q.st === 'tie') { q.full = 1; q.x = bx; q.leap = bh; q.shake = clamp((q.t - ACT.tie + 11) / 6); if (q.t >= ACT.tie) { q.h0 = bh; q.shake = 0; q.br = 0.9; this.jar.bv = 4; this.jar.sq = 1; this.kick(-0.14); this.splash(6); this.sound('swish'); this.go('pass'); } }
    else if (q.st === 'pass') { const k = clamp(q.t / ACT.pass); q.x = mix(q.x0, far, 1 - (1 - k) ** 1.6); q.leap = q.h0 * (1 - k ** 1.7) + Math.sin(k * Math.PI) * 34; if (k >= 1) { q.leap = 0; this.go('run'); } }
    else if (q.st === 'run') {
      q.dir = 1; q.x += (far + Math.sin(q.t * 0.05) * 16 - q.x) * 0.08 * dt; q.wait += dt;
      if (q.t > 46 && !q.left) { this.talk(LINES.gone, 90); this.sound('sweetHide'); this.go('gone'); this.lost += q.n; }
      else if (q.t > 46 && !this.ball && (q.wait > 150 || this.clear(330))) { q.wait = 0; q.left--; this.go('come'); }
    }
    else if (q.st === 'come') { q.dir = -1; q.x = mix(q.x0, near, ease(clamp(q.t / 26))); if (q.t >= 26) { this.talk(LINES.tease[(T.chances - q.left - 1) % 3], T.tease); this.sound('sweetPeek'); this.go('tease'); } }
    else if (q.st === 'tease') { q.x = near + Math.sin(q.t * 0.16) * 5; if (q.t > T.tease && !this.ball) this.go('run'); }
    else if (q.st === 'wrap') {
      const k = q.t / ACT.wrap; q.x -= 0.25 * dt; q.leap = Math.max(q.h0 * (1 - k), Math.sin(clamp(k * 1.15) * Math.PI) * 24);
      if (!this.dust && q.t >= ACT.wrap - DUST_FULL) { this.dust = { x: q.x, y: q.y - MID_T, t: 0 }; this.sound('smash'); g.shake = 6; }
      if (k >= 1) this.knot();
    }
    else if (q.st === 'gone') { q.dir = 1; q.leap = Math.max(0, (q.leap || 0) - (1.5 + q.t * 0.4) * dt); q.x += (4 + q.t * 0.12) * dt; if (q.x > VIEW.W + 160) this.thief = null; }
    else if (q.st === 'tied') { q.leap = q.h0 * (1 - clamp(q.t / 9) ** 2); q.x -= (q.t < 40 ? 0.6 : SPEED.run) * dt; if (q.x < -120) this.thief = null; }
    if (!this.thief) return;
    // กระโดดข้ามของ / หมอบลอดของแขวนเอง
    let up = q.leap || 0, duck = 0;
    if (!['tied', 'dip', 'pull'].includes(q.st)) { const way = wayAt(g.level, q.x + g.camera); up = Math.max(up, way.up); if (!['bag', 'tie', 'wrap'].includes(q.st)) duck = way.duck; }
    q.hop = up; q.duck = duck; q.y = GROUND_Y - up;
    // ถุงบนหลังแกว่งตามแรง: กระโดดขึ้น = ถ่วงลง · ตกลง = ลอยขึ้น · ตอนยืนยั่วห้อยลงกว่าเดิม
    const vy = clamp((up - (q.was ?? up)) / dt, -9, 9), rest = q.st === 'tease' ? 0.2 + Math.sin(q.t * 0.17) * 0.12 : q.st === 'wrap' ? 0.4 + Math.sin(q.t * 0.45) * 0.45 : 0.42 + Math.sin(this.f * 0.36) * 0.05; q.was = up;
    q.bv = (q.bv + (rest - vy * 0.05 - q.br) * 0.09 * dt) * 0.86 ** dt; q.br = clamp(q.br + q.bv * dt, -0.5, 1.1);
  }
  /** ถุงตอนเปิดปาก: เริ่มแฟบหน่อย ใส่ปลาแล้วค่อย ๆ อวบขึ้นจนเต็มขนาด */
  get bagS() { return 0.82 + 0.18 * (this.thief.full ?? 0); }
  /** กลางปากถุงตอนเปิดปากรอ (อยู่ใต้มือที่ชูปลา) */
  get lip() { const q = this.thief, [ax, ay] = thiefHand('raise', TS, 'near'); return [q.x + ax + 23.6 * this.bagS - 2, GROUND_Y - Math.max(q.leap || 0, q.hop) + ay]; }
  /** เอนตัวตอนปา: ง้างหลังนิดหนึ่งแล้วพุ่งไปข้างหน้า (เรียกก่อนวาดน้อง) */
  lean(c) {
    this.minion?.lean?.(c);
    if (this.scare > 28) c.translate(0, -Math.sin((46 - this.scare) / 18 * Math.PI) * 9);          // สะดุ้งตอนโดนคว้าปลา
    if (!(this.swing > 0)) return;
    const k = 1 - this.swing / 18, x = this.cx, y = this.g.player.y;
    c.translate(x, y); c.rotate(k < 0.25 ? -0.5 * k : 0.2 * Math.sin((k - 0.25) / 0.75 * Math.PI) - 0.12 * (1 - (k - 0.25) / 0.75) ** 3); c.translate(-x, -y);
  }

  step(dt) {
    const g = this.g, p = g.player, cam = g.camera, body = g.bodyRect(cam + p.box.x + p.box.w / 2, p.box.y + p.box.h / 2); this.f += dt;
    for (const k of ['pop', 'party', 'scare']) if (this[k] > 0) this[k] -= dt;
    if (!g.mini?.live && !g.weekly?.clearing) this.stepPlan();
    this.stepDrops(dt); this.stepJar(dt); this.row += ((g.combo > 0 || g.comboBreak > 0 ? 1 : 0) - this.row) * 0.16 * dt;
    // ปลาที่กระเด็นออก
    this.loose = this.loose.filter((q) => {
      if (q.t <= 0 && !q.gift) { const [x, y] = this.mouth; q.x0 = x + cam; q.y0 = y; }                // ยังอยู่ในโหล รอเด้งออกทีละตัว
      q.t += dt; const k = clamp(q.t / FLUNG), e = 1 - (1 - k) ** 2; q.px = mix(q.x0, q.x, e); q.py = mix(q.y0, q.y, e) - Math.sin(k * Math.PI) * 70 + (k >= 1 ? Math.sin(this.f * 0.1 + q.ph) * 4 : 0);
      if (k >= 1 && touches(q.px, q.py, 15, body)) { this.add(q.px - cam, q.py, q.n, 0, q.v); if (!q.gift) this.back += q.n; this.sound('fish'); g.particles.burst(q.px, q.py, 7, 'goldfish', 4.5, this.tint(q.v)[1]); return false; }
      if (q.px - cam < -30 && k >= 1) { if (!q.gift) this.lost += q.n; return false; }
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
      if (l.st === 'swim') { l.x += (this.cx + LEAD_AT[0] - l.x) * 0.16 * dt; l.y += (this.midY + LEAD_AT[1] + Math.sin(this.f * 0.11) * 4 - l.y) * 0.26 * dt; }
      else { const k = clamp((l.t - 26) / 44); const j = ease(clamp(l.t / 6)); l.x = mix(l.x0, this.cx + 52, k ? 1 : j) - k * 150; l.y = mix(l.y0, this.midY - 6, k ? 1 : j) - Math.sin(clamp(k * 0.75) * Math.PI) * 150 - k * 60; if (k >= 1) this.lead = null; }
    }
    if (this.thief) this.stepThief(dt); if (this.minion?.step(dt)) this.minion = null;
    this.stepBall(dt); this.stepSack(dt); if (this.dust) { this.dust.x -= 0.8 * dt; if ((this.dust.t += dt) >= DUST_LEN) this.dust = null; }
    this.rings = this.rings.filter((q) => { q.t += dt; return q.t < GOT_FRAMES; });
  }

  // ── วาด ──
  /** got = ออร่าของปลาที่เก็บแล้ว 0..1 */
  fish(c, x, y, r, rot = 0, sx = 1, i = 0, got = 0, body = true, v = i) { drawGoldFish(c, x, y, r, { t: this.f, rot, sx, got, phase: i, body, skin: this.fishSkin, v }); }
  /** ปลาในด่านที่ยังไม่ได้เก็บ (ไม่มีออร่า) */
  /** ชั้นหลังสิ่งกีดขวาง: ของชิ้นใหญ่ของลูกสมุน (ป้อมยาม ป้อมประตู) */
  drawBack(c) { this.minion?.drawBack?.(c); }
  drawFree(c, list) {
    const cam = this.g.camera; for (const q of list) { const x = q.x - cam; if (!q.got && x > -30 && x < VIEW.W + 30) this.fish(c, x, q.y + Math.sin(this.f * 0.06 + q.x * 0.02) * 2, q.r, 0, 1, q.x * 0.013, 0, true, this.kindAt(q.x)); }
  }
  /** ไอคอนบนแถบคะแนน */
  icon(c, x, y, r) { drawGoldFish(c, x, y, r, { skin: this.fishSkin }); }
  /** ปลาที่กระเด็นออก · up = ยังลอยลงมาจากโหล (วาดชั้นเดียวกับโหล) */
  drawLoose(c, up) {
    const cam = this.g.camera, f = this.f;
    for (const q of this.loose) {
      const x = (q.px ?? q.x0) - cam, y = q.py ?? q.y0; if (x > VIEW.W + 40 || q.t <= 0 || (q.t < FLUNG && !q.gift) !== up) continue;
      this.fish(c, x, y, q.n > 1 ? 12.5 : 11, Math.sin(f * 0.3 + q.ph) * 0.16, Math.sin(f * 0.08 + q.ph) > 0 ? 1 : -1, q.ph, 1 - clamp((q.t - 4) / 16), true, q.v);
      const k = clamp((q.t - FLUNG + 14) / 14); if (k) bubble(c, x, y, 22 * ease(k) * (1 + Math.sin(f * 0.12 + q.ph) * 0.05), k);
    }
  }
  drawDrops(c, up) { for (const q of this.drops) { if (!!q.up !== up) continue; c.save(); c.globalAlpha *= 1 - q.t / 34; c.fillStyle = '#BFEFFF'; c.strokeStyle = '#6FBFE6'; c.lineWidth = 0.8; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fill(); c.stroke(); c.restore(); } }
  /** ดวงออร่าของปลาที่เพิ่งเก็บ ลอยมาหาโหล · 0 = เพิ่งเก็บ ยังลอยอยู่หลังหัวน้อง · 1 = พ้นหัวแล้ว · 2 = ถึงปากโหล กำลังหล่นหายหลังขอบด้านหน้า */
  drawShown(c, part) {
    const head = this.g.player.y - 104;
    for (let i = this.shown.length - 1; i >= 0; i--) {
      const s = this.shown[i]; if ((s.t >= FLYIN ? 2 : s.y > head && s.x > this.cx - 70 ? 0 : 1) !== part) continue;
      if (s.t <= 0) continue;
      const { id, tint } = fishGlow(this.fishSkin, s.v), a = clamp(s.t / 5), z = MOTE_R * (1 + Math.sin(this.f * 0.32 + s.ph) * 0.1), q = s.tail || [];
      for (let n = 4; n >= 1; n--) { const m = n * 4 - 2; if (m + 1 < q.length) glowMote(c, q[m] + Math.sin(this.f * 0.2 + s.ph + n) * 1.2, q[m + 1], z * (0.78 - n * 0.13), 'fish-' + id, tint, a * (0.9 - n * 0.17)); }          // หางเม็ดแสงเล็ก ๆ ไล่จาง
      glowMote(c, s.x, s.y, z, 'fish-' + id, tint, a); glowMote(c, s.x, s.y, z * 0.62, 'fish-' + id, tint, a);          // ซ้อนแกนสว่าง ไม่ให้หม่นบนฟ้า
    }
  }
  /** ชั้นแถบบนของจอ: โหลมุมซ้ายบน ปลาที่ลอยเข้าออก และลูกสมุนตอนดึง/ล้วงโหล (เรียกก่อนวาดตัวเลขบนแถบ) */
  drawTop(c) {
    const f = this.f, at = jarHome(c); this.home.x = at.x; this.home.y = at.y - coverExt(c).top;          // iPad: แถบบนอยู่เหนือฉาก 420 ขึ้นไปอีก
    this.drawJar(c); this.drawShown(c, 1);
    if (this.shown.some((s) => s.t >= FLYIN)) { const j = this.jar, y = j.y - j.hop, z = this.jarS; c.save(); c.translate(j.x, y); c.rotate(j.rot); c.scale(z, z); clipMouth(c, this.skin); c.scale(1 / z, 1 / z); c.rotate(-j.rot); c.translate(-j.x, -y); this.drawShown(c, 2); c.restore(); }
    // ฝูงใหญ่มีฟองและประกายผุดเหนือโหล
    const lv = this.tune.marks.filter((m) => this.count >= m).length, z = this.jarS / 0.6;
    for (let i = 0; i < lv * 5; i++) {
      const k = (f * 0.012 + i * 0.37) % 1, x = this.jar.x + (((i * 17) % 38) - 19) * z * (1 + k * 0.5) + Math.sin(f * 0.05 + i) * 3, y = this.mouth[1] + (9 - k * 22) * z, a = Math.sin(k * Math.PI);
      c.save(); c.globalAlpha *= a * 0.85; c.translate(x, y);
      if (i % 2 && lv > 1) { c.fillStyle = lv > 2 ? '#FFD75E' : '#FFF6B8'; c.beginPath(); for (let j = 0; j < 8; j++) { const q = j / 8 * TAU, m = j % 2 ? 1.5 : 5; c.lineTo(Math.cos(q) * m, Math.sin(q) * m); } c.fill(); }
      else { c.strokeStyle = '#F4FFFF'; c.fillStyle = 'rgba(210,250,255,.4)'; c.lineWidth = 1.1; c.beginPath(); c.arc(0, 0, 2 + (i % 3) * 1.1, 0, TAU); c.fill(); c.stroke(); }
      c.restore();
    }
    if (UP.includes(this.thief?.st) || ON.includes(this.thief?.st)) this.drawThief(c);
    this.drawLoose(c, true); this.drawDrops(c, true);
  }
  /** ชั้นหลังตัวน้อง (ของรอเก็บ ลูกสมุนหลังล้วงเสร็จ) */
  draw(c) {
    const cam = this.g.camera, f = this.f; this.drawLoose(c, false); this.minion?.draw(c); this.drawShown(c, 0);
    for (const a of this.picks) { const x = a.x - cam, y = a.y + Math.sin(f * 0.07) * 6; if (x > VIEW.W + 40) continue; pickupAura(c, x, y, 25, 'rgba(255,196,96,A)', f); drawPuffer(c, x, y, PUFF_R[2], { t: f }); }
    this.drawDrops(c, false);
    // เพิ่งเก็บได้: แสงแตกวิบวับแบบเดียวกับของกินในด่านปกติ สีตามลายปลา
    for (const q of this.rings) { const { id, tint } = fishGlow(this.fishSkin, q.v); const x = q.x - cam, k = q.t / GOT_FRAMES; gotSparkle(c, x, q.y, 18.5, k, q.x * 0.37, 'fish-' + id, tint, 0.78); gotSparkle(c, x, q.y, 13, k, q.x * 0.37 + 0.6, 'fish-' + id, tint, 0); }          // แสงก้อนกลางจาง ๆ + เม็ดแสงสองวง
    const l = this.lead;
    if (l?.st === 'swim') {          // ผู้คุ้มครอง: ตัวเล็กในฟองพลังทอง + โล่แสงกางหน้าน้อง
      const on = clamp(l.t / 16), pop = Math.sin(clamp(l.t / 20) * Math.PI) * 0.2, r = mix(PUFF_R[2], PUFF_R[0], ease(on)) * (1 + pop);
      drawGuardShield(c, l.x - LEAD_AT[0], l.y - LEAD_AT[1], f, on); drawGuardian(c, l.x, l.y, r, f, on, () => drawPuffer(c, l.x, l.y, r, { t: f }));
    } else if (l && l.t < 26) drawGuardBurst(c, l.x, l.y, l.t, -1);
    else if (l) { const out = clamp((l.t - 26) / 44), puff = 1 - clamp((l.t - 24) / 12); drawPuffer(c, l.x, l.y, mix(PUFF_R[0], PUFF_R[1], puff), { t: f, puff, rot: -out * 9, dizzy: true, alpha: 1 - clamp((out - 0.7) / 0.3) }); }
    if (!UP.includes(this.thief?.st) && !ON.includes(this.thief?.st)) this.drawThief(c);
    this.drawSack(c); if (this.dust) drawDustCloud(c, this.dust.x, this.dust.y, this.dust.t);
  }
  /** ปลาในถุง */
  bagFish(loot, on = loot.length) { return { n: on, fish: (c, x, y, i, sx, rot) => this.fish(c, x, y, BAG_IN, rot, sx, i, 0, true, loot[i]?.v ?? i) }; }
  paintThief(c, pose, o = {}) { const q = this.thief; drawFishThief(c, q.x, q.y, { pose, t: this.f, s: TS, dir: q.dir, look: this.stare, shake: q.shake || 0, mood: q.born + q.left + (q.st === 'dip' ? 1 : q.st === 'bag' ? 2 : 0), v: q.t, ...o }); }
  /** ท่าล้วง หย่อน มัด: ถุงแทรกอยู่ระหว่างตัวกับมือข้างที่จับ */
  drawSteal(c) {
    const q = this.thief, f = this.f, k = clamp(q.hop / 110);
    c.fillStyle = `rgba(58,29,11,${0.2 * (1 - k * 0.6)})`; c.beginPath(); c.ellipse(q.x, GROUND_Y + 1, 25 * (1 - k * 0.4), 3, 0, 0, TAU); c.fill();
    if (q.st === 'dip') return this.paintThief(c, 'reach', { skip: ['armF'] });
    if (q.st === 'bag') {
      const [x, y] = this.lip, z = clamp((q.t - 5) / 9), s = this.bagS * z * (1 + Math.sin(z * Math.PI) * 0.22), b = Math.sin((q.pop || 0) * Math.PI) * 0.07, held = q.loot.filter((p) => !p.drop), one = (p) => this.fish(c, p.x, p.y, 7.6, p.r, 1, p.ph, 1 - clamp(p.t / 14), true, p.v);
      held.forEach(one); this.paintThief(c, 'raise', { skip: ['armN'] });
      if (s > 0.05) { const inside = q.loot.filter((p) => p.in); drawFishBag(c, x, y, { state: 'open', s, sx: 1 + b, sy: 1 - b, rot: Math.sin(f * 0.13) * 0.04, t: f, slosh: b * 1.4, ...this.bagFish(inside) }); }
      const drop = q.loot.filter((p) => p.drop && !p.in); if (drop.length) overBagLip(c, x, y, { s: Math.max(0.1, s) }, () => drop.forEach(one));
      return this.paintThief(c, 'raise', { only: ['armN'] });
    }
    const [ax, ay] = thiefHand('fist', TS), w = Math.sin(f * 0.62), u = q.shake || 0; this.paintThief(c, 'fist', { skip: ['armF', 'armN'] });
    drawFishBag(c, q.x + ax + 2, q.y + ay + 1 - u * 3, { state: 'tied', rot: -0.3 + w * 0.09 * (1 - u), sx: 1 - Math.abs(w) * 0.05 + Math.sin(u * Math.PI) * 0.12, sy: 1 + Math.abs(w) * 0.03 - Math.sin(u * Math.PI) * 0.12, t: f, slosh: w * 0.16, ...this.bagFish(q.loot) });
    this.paintThief(c, 'fist', { only: ['armF', 'armN'] });          // สองมือจับคอถุงอยู่ด้านหน้า
  }
  drawSack(c) {
    const k = this.sack; if (!k) return; const f = this.f, torn = k.st === 'torn', shake = k.t > ACT.leak && !torn ? Math.sin(k.t * 2.4) * 1.6 : 0;
    c.save(); c.translate(k.x + shake, k.y); c.scale(k.dir, 1);
    drawFishBag(c, 0, 0, { state: torn ? 'torn' : k.t > ACT.leak ? 'leak' : 'carry', by: 'mid', rot: k.rot * (torn ? 1 : k.dir), sx: torn ? 1 + Math.sin(clamp(k.t / 10) * Math.PI) * 0.2 : 1, sy: torn ? 1 : 1 + Math.sin(k.t * 0.5) * 0.04, t: f, water: torn ? 0 : 1 - clamp((k.t - ACT.leak) / (ACT.burst - ACT.leak)) * 0.4, slosh: Math.sin(k.t * 0.4) * 0.25, ...(torn ? null : this.bagFish(k.loot)) });
    c.restore();
  }
  drawThief(c) {
    const q = this.thief; if (!q) return; if (['dip', 'bag', 'tie'].includes(q.st)) return this.drawSteal(c);
    const pose = q.st === 'wrap' ? 'shock' : q.st === 'tease' ? 'tongue' : q.st === 'tied' ? 'yarn' : q.st === 'pull' ? 'raise' : q.hop > 14 ? 'leap' : 'run', wrap = q.st === 'wrap' ? q.t / ACT.wrap : 0;
    if (q.st === 'tease') pickupAura(c, q.x, q.y - 40, 34, 'rgba(255,232,120,A)', this.f);
    c.fillStyle = `rgba(58,29,11,${0.2 * (1 - clamp(q.hop / 110) * 0.6)})`; c.beginPath(); c.ellipse(q.x, GROUND_Y + 1, 27 * (1 - clamp(q.hop / 110) * 0.4), 3, 0, 0, TAU); c.fill();
    if (wrap) drawYarnCoil(c, q.x, q.y - MID_T, wrap, false, this.f);
    c.save(); c.translate(q.x, q.y); if (wrap) c.rotate(Math.sin(q.t * 0.5) * 0.09); else if (q.st === 'pull') c.rotate(-0.1 + Math.sin(q.t * 0.5) * 0.07); else if (q.hop > 14 && q.st !== 'tied') c.rotate(q.dir * 0.12); if (q.st === 'tied') c.translate(0, -Math.abs(Math.sin(q.t * 0.24)) * 6); c.scale(1 + (q.squat || 0) * 0.14, 1 - Math.max((q.duck || 0) * 0.42, (q.squat || 0) * 0.24));
    const pop = q.st === 'tied' ? Math.sin(clamp(q.t / 14) * Math.PI) * 0.16 : 0; c.scale(1 + pop, 1 - pop);          // โดนไหมพรมแล้วยุบเด้ง
    const hold = q.st === 'tied' || UP.includes(q.st) ? null : (g) => drawFishBag(g, 0, 0, { state: 'carry', rot: q.br, t: this.f, slosh: clamp(q.bv * 2.4, -0.4, 0.4), ...this.bagFish(q.loot) });
    drawFishThief(c, 0, 0, { pose, t: this.f, s: TS, dir: q.dir, look: this.stare, hold, tight: clamp((wrap - 0.6) / 0.3), mood: q.born + q.left, v: q.t });
    c.restore(); if (wrap) drawYarnCoil(c, q.x, q.y - MID_T, wrap, true, this.f);
  }
  /** ชั้นหน้าตัวน้อง (ปลาปักเป้าตอนพอง กล่องคำพูด ตกใจ) */
  drawFront(c) {
    const l = this.lead;
    if (l?.st === 'puff' && l.t < 26) {          // รับการชนแทน: โล่วาบแล้วแตก ปลาพองขึ้นมาบัง
      const lit = 1 - clamp(l.t / 12); drawGuardShield(c, this.cx, this.midY, this.f, lit, lit); drawGuardBurst(c, l.x, l.y, l.t, 1);
      drawPuffer(c, l.x, l.y, mix(PUFF_R[0], PUFF_R[1], clamp(l.t / 5)), { t: this.f, puff: clamp(l.t / 5) * (1 - clamp((l.t - 20) / 6) * 0.4) * (1 + Math.sin(l.t * 0.9) * 0.05) });
    }
    // ไหมพรม: ถือรอเหนือหัวตอนมีลูกสมุน → ลอยไปหามันพร้อมเส้นลากตาม
    const aim = this.aim, b = this.ball;
    if (b?.t < 0 || !b && this.acting) { /* ไหมพรมอยู่ในมือ วาดมากับท่าน้องแล้ว */ }
    else if (b) { if (b.t > 2) drawYarnString(c, b.x0, b.y0, b.x, b.y, this.f); drawYarnBall(c, b.x, b.y, 12.5, b.t * 0.55, { tail: b.t <= 2 }); }
    else if (aim !== 'off') { const k = 1 - this.cool / this.tune.reload, x = this.cx + 30, y = this.midY - 62 + Math.sin(this.f * 0.14) * 3; if (aim === 'ready') pickupAura(c, x, y, 17, 'rgba(255,150,200,A)', this.f * 2); drawYarnBall(c, x, y, 12 * mix(0.35, 1, k), this.cool ? this.f * 0.3 : Math.sin(this.f * 0.09) * 0.22, { swing: Math.sin(this.f * 0.13) * 0.3 }); }
    // เกมบอกจังหวะ: ตอนรอ (ครั้งแรก ๆ) กับตอนปาได้
    const cue = aim === 'ready' ? 'ปาเลย!' : aim === 'wait' && !this.cool && !this.caught ? 'รอมันหันมาก่อน' : '';
    // กระโดดสูงจนป้ายขึ้นต่อไม่ได้ (ชนแถบบน) = เลื่อนไปข้างขวาของไหมพรม ไม่ทับหน้าน้อง · iPad แถบบนอยู่สูงกว่า ป้ายจึงขึ้นต่อได้อีก
    if (cue) { const now = aim === 'ready', cap = 118 - coverExt(c).top, side = ease(clamp((cap - (this.midY - 98)) / 30)); c.save(); c.translate(this.cx + 30 + side * ((now ? 52 : 79) + 26), Math.max(cap, this.midY - 98)); if (now) { const z = 1 + Math.sin(this.f * 0.3) * 0.045; c.scale(z, z); } jelly(c, now ? 104 : 158, now ? 38 : 32, now ? 'gold' : 'plum'); label(c, cue, now ? 20 : 15, now ? '#6B3208' : '#FFFFFF', now ? 'rgba(255,255,255,.6)' : 'rgba(60,20,80,.5)'); c.restore(); }
    if (this.scare > 0) drawScared(c, this.cx + 22, this.g.player.y - 98, this.f, clamp(this.scare / 12));
    this.minion?.drawFront(c);
    const q = this.thief, s = q?.say; if (!s) return;
    const by = ON.includes(q.st);          // ยืนบนโหล = กล่องเยื้องขวา ไม่ทับถุง
    const w = cloudWidth(c, s.text) / 2, k = clamp(s.t / 9) * clamp((s.dur - s.t) / 8), tx = q.x, ty = q.y - (['dip', 'bag', 'tie'].includes(q.st) ? 82 : 80), high = ty < 176;      // ลอยสูง = กล่องไปอยู่ข้าง ๆ ไม่ทับแถบหัวใจ
    drawCloudTalk(c, { text: s.text, x: clamp(high ? tx + w + 70 : by ? tx + w + 34 : tx + w - 18, w + 12, VIEW.W - w - 190), y: high ? Math.max(150, ty + 10) : by ? Math.max(156, ty - 34) : ty - 48, tx: high ? tx + 34 : tx, ty: high ? Math.max(156, q.y - 50) : ty, k: ease(k), tone: 'tree', t: this.f });
  }
}
