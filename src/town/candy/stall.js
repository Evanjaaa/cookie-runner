// src/town/candy/stall.js
// ─────────────────────────────────────────────────────────────
// ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026): ประกอบตัวร้าน + น้องหุ่น Candy Bot ที่ยืนขายอยู่ในร้าน (ไม่มีโต๊ะ)
//   ว่าง = เต้นดุ๊กดิ๊ก สลับโบกมือ/ถือลูกโป่ง/ยื่นสายไหม · มีคนเดินมา = หันไปโบกมือทัก
//   ทำสายไหม (ผู้ใช้ 25 ธ.ค.): หยิบกระปุกน้ำตาลสีที่สั่งจากชั้นหลัง → เปิดฝา ตวงสองช้อนเทกลางหัวหมุน → ปิดฝาโยนกลับชั้น
//     → เครื่องพ่นใย หมุนไม้วนรอบขอบชาม ค่อย ๆ ยกขึ้นรวบเป็นก้อนฟู → พองเป็นรูปที่สั่ง → เดินมายื่นให้
//   ทำลูกโป่ง: ก้มลงใต้เคาน์เตอร์หยิบลูกที่ยังไม่เป่า → สวมหัวสูบ เป่าพองทีละจังหวะ → ผูกเชือก → ยื่นให้ · ลูกค้ายังไม่มา = ถือรอไว้
// พิกัดในไฟล์ = หน่วยของ stall-art.js (0,0 = กลางร้านบนพื้น) · ตัวหุ่นย่ออีก BK เท่า
// เวลานับเป็นเฟรม (60 ต่อวินาที)
// ─────────────────────────────────────────────────────────────
import { cached } from '../world.js';
import { CANDY, GY } from '../layout.js';
import { drawBot, SHO, REST, bendOf } from './bot-art.js';
import { drawFloss, drawBalloon, flossGrow, string, HUE, KNOT, soft } from './goods-art.js';
import { JARS, JAR, jarX, sugarJar, spoon, BOWL, grains, wisps, limp } from './props-art.js';
import { stallBack, stallFront, stallPosts, stallRoof, roofBell, BELL, cup, tank, NOZ, tray, machineBack, machineFront, spindle, dome, PAN } from './stall-art.js';

const K = CANDY.k, BK = 0.48, FLOOR = -102, HOME = -84;        // หุ่นยืนบนยกพื้นหลังเคาน์เตอร์
const MX = 172, MY = -134, TX = -226, TY = -138, CX = -336, CY = -140, RX = 347, RY = -136;
const FLOSS_K = 0.75, BALL_K = 0.78;                          // ขนาดของในมือหุ่น (หน่วยร้าน)
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ramp = (t, a, b) => ease((t - a) / (b - a));
const pop = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 + Math.sin(u * Math.PI * 2.3) * Math.exp(-u * 4.2) * -0.5 - Math.exp(-u * 7) * (1 - u));   // โผล่มาแล้วเด้งดึ๋ง

const S = {
  x: HOME, v: 0, mode: 'idle', t: 0, job: null, act: 'dance', at: 0, n: 0, look: 0, ant: 0, antV: 0, hop: 0, tilt: 0, lean: 0, sq: 0,
  L: { ...REST.L, bend: -1 }, R: { ...REST.R, bend: 1 }, lid: 0, spin: 0, phi: 0, duck: 0, back: false, blink: 0, say: '', sayT: -999, near: false, seen: -9999, clock: 0, sway: 0,
};
let H = { sfx() {}, give() {} };
export const initStall = (hooks) => { H = hooks; };
export const botBusy = () => !!S.job;
/** หุ่นไม่ได้พูดหรือทำของอยู่ (ขึ้นป้าย "สั่ง…" ได้ ไม่บังตัวหุ่น) */
export const stallQuiet = () => S.mode === 'idle' && S.sayT <= S.clock;
/** ความคืบหน้าของที่กำลังทำ 0–1 (โชว์บนป้าย) */
export const jobAt = () => (S.job ? clamp(S.t / (S.job.kind === 'floss' ? T_F.done : T_B.done), 0, 1) : 0);
const say = (s, n = 170) => { S.say = s; S.sayT = S.clock + n; };

/**
 * ลำดับเวลา (เฟรม) — สายไหม: grab หยิบกระปุก · swap ส่งเข้ามือซ้าย · open เปิดฝา · scoop ตวงช้อนละ SC · shut ปิดฝา · toss โยนกลับชั้น · on เครื่องเริ่มพ่นใย · stick หยิบไม้ · go วนไม้ · spin ยกขึ้น · lift พองเป็นรูป
 *   ลูกโป่ง: down ก้มลง · up โผล่ขึ้น · show ชูให้ดู · fit สวมหัวสูบ · puff เป่า · tie ผูก
 *   เดินยังไม่ถึงที่ = เวลาหยุดรอก่อนถึงจังหวะ grab / open / down (gate)
 */
const T_F = { grab: 48, swap: 78, open: 96, scoop: [120, 194], shut: 268, toss: 294, land: 322, on: 300, stick: 306, go: 330, spin: 516, lift: 566, done: 584 }, SC = 74;
const T_B = { down: 26, up: 98, show: 120, fit: 152, puff: [188, 226, 264], tie: 310, done: 348 };
const WORK = 36, DUCK = 165, JK = JAR.k / BK, LH = { x: -58, y: -122 };   // ยืนข้างเครื่อง · ก้มลึก · ขนาดกระปุกในมือ · มือซ้ายที่อุ้มกระปุก
const JX = LH.x + 44, RIM = LH.y + 44 + JAR.rim * JK, PY = (MY - 101 - FLOOR) / BK;   // กลางปากกระปุก · ปากหัวหมุน (พิกัดตัวหุ่น)
/** ช้อนที่สองจังหวะ: เวลาในช้อนนี้ 0–SC (null = ไม่ได้ตวงอยู่) */
const scoopAt = (t) => { const s = T_F.scoop.findLast((q) => t >= q); return s == null || t >= s + SC ? null : t - s; };
/** เริ่มทำของที่จ่ายเงินแล้ว */
export function makeGood(good) {
  if (S.job) return false;
  S.job = good; S.mode = 'make'; S.t = 0; S.act = null; say(good.kind === 'floss' ? 'รับทราบ ปั่นให้เดี๋ยวนี้เลย!' : 'ได้เลย เป่าให้ฟู ๆ เลยนะ!', 130);
  return true;
}
/** ของที่ยังทำไม่เสร็จ/ยังไม่ได้รับ (ออกจากเมืองกลางคัน = คืนของให้เลย ไม่หายไปกับเงิน) */
export function takePending() { const g = S.job; S.job = null; S.mode = 'idle'; S.t = 0; S.act = 'dance'; S.at = 0; S.duck = 0; return g; }

const IDLE = [['dance', 300], ['hold', 280], ['dance', 260], ['offer', 260], ['dance', 280], ['wave', 170]];
const HELLO = ['ยินดีต้อนรับเหมียว!', 'สายไหมฟู ๆ มาแล้ว!', 'เลือกได้เลยน้า~', 'วันนี้เอารูปอะไรดี?'];
/**
 * ทุกเฟรม · me = { x (พิกัดเมือง), y, here } · view = อยู่ในจอไหม (นอกจอยังเดินเวลางานต่อ แต่ไม่คิดท่า)
 */
export function stepStall(dt, me, view) {
  S.clock += dt; S.sway += dt; const px = (me.x - CANDY.x) / K, close = me.here && Math.abs(px) < 520 && me.y > GY - 30;
  let want = HOME + Math.sin(S.clock * 0.004) * 22, look = 0, jumpHop = 0;
  const T = { L: { ...REST.L }, R: { ...REST.R }, tilt: 0, lean: 0, sq: 0, hop: 0, lid: 0 };
  if (S.mode === 'idle') {
    if (close && !S.near && S.clock - S.seen > 420) { S.act = 'wave'; S.at = 0; S.n = 5; S.seen = S.clock; say(HELLO[Math.floor(Math.random() * HELLO.length)]); if (Math.abs(px) < 420) H.sfx('candyHi'); }
    if (close) S.seen = Math.max(S.seen, S.clock - 240);
    S.near = close; S.at += dt;
    if (!S.act || S.at > IDLE[S.n][1]) { S.n = S.act ? (S.n + 1) % IDLE.length : 0; S.act = IDLE[S.n][0]; S.at = 0; }
    if (close) want = clamp(px + (px > HOME ? -146 : 146), -150, -52);   // ยืนข้าง ๆ ลูกค้า ไม่ให้ตัวน้องบัง · ไม่เลย -52: กางแขนขวาแล้วไม่ล้ำเข้าเครื่องสายไหม
    look = close ? clamp((px - S.x) / 180, -1, 1) : Math.sin(S.clock * 0.011) * 0.5;
    const b = S.clock * 0.105, beat = Math.sin(b);
    if (S.act === 'dance') {   // ดุ๊กดิ๊ก: โยกซ้ายขวา แขนสลับขึ้นลงตามจังหวะ
      T.lean = beat * 0.07; T.tilt = -beat * 0.09; T.hop = Math.abs(beat) * 9; T.sq = 0.03 * Math.cos(b * 2);
      T.L = { x: -150 - beat * 10, y: -196 - Math.max(0, beat) * 74, rot: 0.3 }; T.R = { x: 150 - beat * 10, y: -196 - Math.max(0, -beat) * 74, rot: -0.3 };
    } else if (S.act === 'wave') { const w = Math.sin(S.clock * 0.2); T.R = { x: 164 + w * 16, y: -302 + Math.abs(w) * 6, rot: w * 0.42 }; T.tilt = 0.06 + w * 0.02; T.lean = -0.03; T.hop = Math.abs(Math.sin(S.clock * 0.1)) * 5; look = close ? look : 0.4; }
    else if (S.act === 'hold') { T.R = { x: 178, y: -244 + Math.sin(S.clock * 0.05) * 6, grip: 1 }; T.L = { x: -112, y: -118, grip: 1, at: 1 }; T.lean = beat * 0.035; T.tilt = beat * 0.05; T.hop = Math.abs(beat) * 4; }
    else { T.R = { x: 172, y: -228 + Math.sin(S.clock * 0.08) * 7, grip: 1 }; T.L = { x: -172, y: -196 + Math.sin(S.clock * 0.08 + 1.4) * 7, grip: 1 }; T.tilt = Math.sin(S.clock * 0.05) * 0.05; T.hop = Math.abs(beat) * 3; }
  } else {
    const floss = S.job?.kind === 'floss', t0 = S.t; S.t += dt; S.duck = 0;
    if (S.mode === 'make') {   // ยังเดินไม่ถึงที่ = รอก่อน
      const gate = floss ? [[T_F.grab - 22, grabX()], [T_F.open, WORK]] : [[T_B.down, TX + 98]];
      for (const [f, x] of gate) if (t0 < f && S.t >= f && Math.abs(S.x - x) > 10) S.t = f - 0.001;
    }
    const hit = (f) => t0 < f && S.t >= f, t = S.t;
    S.near = close; S.seen = S.clock;
    if (S.mode === 'make' && floss) {
      want = t < T_F.grab ? grabX() : WORK; look = t < T_F.grab ? 0.95 : t < T_F.open ? 0.1 : 0.5;
      T.lid = ramp(t, T_F.open - 14, T_F.open + 14) * (1 - ramp(t, T_F.lift - 14, T_F.lift + 14)); T.phi = -0.2;
      const u = scoopAt(t), bowl = (x, y, phi) => { T.phi = phi; T.R = { x: x - BOWL * Math.cos(phi), y: y - BOWL * Math.sin(phi), grip: 1, at: 1 }; }, PX = (MX - S.x) / BK;
      if (t >= T_F.swap && t < T_F.toss) T.L = { ...LH, grip: 1, at: 1 };
      if (t < T_F.grab) { if (Math.abs(S.x - grabX()) < 34) T.R = { x: (jarX(S.job.hue) - S.x) / BK, y: (JAR.y - 24 - FLOOR) / BK, grip: t > T_F.grab - 9, at: 1 }; T.tilt = 0.07; }   // เอื้อมหยิบกระปุกจากชั้นหลัง
      else if (t < T_F.swap) { T.R = { x: 32, y: -164, grip: 1, at: 1 }; T.L = { ...LH, at: 1 }; }   // หยิบลงมาไว้หน้าตัว มือซ้ายรอรับ
      else if (t < T_F.open) T.R = { x: JX + 44, y: RIM - 6, at: 1 };
      else if (t < T_F.scoop[0]) { const o = ramp(t, T_F.open + 4, T_F.open + 18); T.R = { x: JX + 30 - o * 34, y: RIM - 16 - Math.sin(o * 3.14) * 46 - o * 30, grip: 1, at: 1 }; T.tilt = -0.06; look = -0.1; }   // เปิดฝา
      else if (u != null) {   // ตวง: จุ่ม → ยก → เทกลางหัวหมุน
        if (u < 12) bowl(JX + 8, RIM - 46, 1.25); else if (u < 25) bowl(JX + 4, RIM + 26, 1.45); else if (u < 34) bowl(JX + 22, RIM - 62, 0.2); else if (u < 47) bowl(PX - 22, PY - 66, -0.04); else bowl(PX - 22, PY - 50, 0.95 + Math.sin(t * 0.9) * 0.07);
        T.lean = u > 34 ? 0.06 : -0.02; T.tilt = u > 34 ? 0.08 : -0.05; look = u > 30 ? 0.9 : -0.05; T.hop = u > 47 ? Math.abs(Math.sin(t * 0.3)) * 3 : 0;
      } else if (t < T_F.shut + 10) bowl(JX + 4, RIM + 30, 1.45);   // เก็บช้อนไว้ในกระปุก
      else if (t < T_F.toss) { T.R = { x: JX + 26, y: RIM - 20, grip: 1, at: 1 }; look = 0; }
      else if (t < T_F.go) {   // โยนกระปุกกลับชั้น แล้วหยิบไม้จากใต้เคาน์เตอร์
        T.L = { x: -168, y: -330, at: 1 }; T.R = t < T_F.toss + 16 ? { x: 118, y: -58, grip: 1, at: 1 } : { x: 142, y: -326, grip: 1, at: 1 }; T.hop = Math.abs(Math.sin((t - T_F.toss) * 0.2)) * 12; look = 0.8; T.tilt = 0.07;
      } else if (t < T_F.spin) {   // วนไม้รอบขอบชาม ค่อย ๆ ยกขึ้น
        const a = (t - T_F.go) * 0.125 - 1.2, r = ramp(t, T_F.go, T_F.go + 24), hx = MX + Math.cos(a) * 46 * r, hy = MY + PAN.y - 6 + Math.sin(a) * 9 * r - ramp(t, T_F.go + 50, T_F.spin) * 34;
        S.back = Math.sin(a) < -0.15; T.R = { x: (hx - S.x) / BK - Math.sin(DIP) * 62 * FLOSS_K / BK, y: (hy - FLOOR) / BK + Math.cos(DIP) * 62 * FLOSS_K / BK, grip: 1, at: 1 };
        T.lean = 0.05 + Math.cos(a) * 0.03; T.tilt = 0.05 + Math.sin(a) * 0.04; T.hop = Math.abs(Math.sin(t * 0.1)) * 4; look = 0.9;
      } else { T.R = { x: 172, y: -336, grip: 1, at: 1 }; T.L = { x: -150, y: -286, rot: -0.2 }; T.hop = Math.abs(Math.sin((t - T_F.spin) * 0.13)) * 14; look = 0.5; }
      if (hit(T_F.grab)) H.sfx('candyJar'); if (hit(T_F.open - 12)) H.sfx('candyLid'); if (hit(T_F.open + 5)) { H.sfx('candyPop'); say('ตวงน้ำตาลก่อนน้า~', 70); }
      T_F.scoop.forEach((q, i) => { if (hit(q + 14)) H.sfx('candyScoop'); if (hit(q + 48)) { H.sfx('candyPour'); say(['หนึ่งช้อน…', 'สองช้อน พอดีเป๊ะ!'][i], 58); } });
      if (hit(T_F.shut + 16)) H.sfx('candyJar'); if (hit(T_F.toss)) H.sfx('candyToss'); if (hit(T_F.land)) H.sfx('candyJar'); if (hit(T_F.on)) H.sfx('candySpin'); if (hit(T_F.go + 30)) say('หมุน ๆ รวบให้ฟู ๆ เลย~', 110);
      if (hit(T_F.lift - 22)) H.sfx('candyPuff');
      if (t >= T_F.done) { S.mode = 'ready'; S.t = 0; say('เสร็จแล้ว น่ากินสุด ๆ!'); }
    } else if (S.mode === 'make') {
      want = TX + 98; look = -0.8;
      const rub = t - T_B.fit;
      if (t < T_B.down) T.hop = Math.abs(Math.sin(t * 0.26)) * 10;
      else if (t < T_B.up) { const w = Math.sin(t * 0.42) * ramp(t, T_B.down + 14, T_B.down + 24); T.L = { x: -96 + w * 10, y: -118, at: 1 }; T.R = { x: 92 + w * 10, y: -118, at: 1 }; T.lean = w * 0.07; T.tilt = -w * 0.1; look = w * 0.5; }   // ก้มคุ้ยหาใต้เคาน์เตอร์
      else if (t < T_B.show + 10) { T.L = { x: -160, y: -326, grip: 1, at: 1 }; T.R = { x: 162, y: -230, rot: 0.2 }; T.hop = Math.abs(Math.sin((t - T_B.up) * 0.16)) * 10; }   // โผล่ขึ้นมาชูลูกที่ยังไม่เป่า
      else if (t < T_B.puff[0]) { const w = rub > 0 ? Math.sin(rub * 0.55) * Math.exp(-rub * 0.07) * 9 : 0; T.L = { x: (TX - S.x) / BK + 12, y: (TY + NOZ - FLOOR) / BK - 4 + w, grip: 1, at: 1 }; T.lean = -0.06; T.tilt = -0.06; }   // สวมปากลูกโป่งเข้าหัวสูบ
      else if (t < T_B.tie) { const k = T_B.puff.filter((p) => t >= p).length, w = Math.max(0, ...T_B.puff.map((p) => (t >= p ? Math.exp(-(t - p) * 0.09) : 0))); T.L = { x: (TX - S.x) / BK + 18, y: (TY + NOZ - FLOOR) / BK + 6, grip: 1, at: 1 }; T.R = { x: 160, y: -206 - w * 90, rot: -0.3 }; T.lean = -0.04 - w * 0.04; T.sq = w * 0.09; T.tilt = -0.05 - k * 0.01; }
      else { T.L = { x: -160, y: -224, grip: 1 }; T.R = { x: 150, y: -290, rot: 0.2 }; T.hop = Math.abs(Math.sin((t - T_B.tie) * 0.14)) * 13; }
      S.duck = ramp(t, T_B.down, T_B.down + 20) * (1 - pop((t - T_B.up) / 26));
      if (hit(T_B.down)) say('ขอหยิบลูกโป่งแป๊บนะ~', 74); for (const f of [T_B.down + 20, T_B.down + 40, T_B.down + 56]) if (hit(f)) H.sfx('candyRummage'); if (hit(T_B.up)) { H.sfx('candyPop'); say('เจอแล้ว!', 60); } if (hit(T_B.fit - 4)) H.sfx('candyStretch');
      for (const p of T_B.puff) if (hit(p)) H.sfx('candyPump', T_B.puff.indexOf(p));
      if (hit(T_B.tie)) H.sfx('candyTie');
      if (t >= T_B.done) { S.mode = 'ready'; S.t = 0; say('ลูกโป่งมาแล้ว จับแน่น ๆ น้า!'); }
    } else if (S.mode === 'ready') {   // เดินไปหาลูกค้าแล้วยื่นข้ามเคาน์เตอร์ · อยู่ไกล = ถือรอ
      const sd = floss ? 1 : -1, hand = floss ? 'R' : 'L'; want = close ? clamp(px - sd * 108, -150, 74) : HOME; look = clamp((px - S.x) / 180, -1, 1);
      const reach = close && Math.abs(S.x - want) < 14 && Math.abs(px - (S.x + sd * 108)) < 190 && t > 14; S.reach = reach ? (S.reach || 0) + dt : 0;
      T[hand] = reach ? { x: clamp((px - S.x) / BK * 0.62 + sd * 66, -290, 290), y: -176, grip: 1, at: 1 } : { x: sd * 172, y: -236 + Math.sin(S.clock * 0.09) * 8, grip: 1 };
      T.lean = reach ? sd * 0.08 : 0; T.tilt = sd * 0.05; T.hop = reach ? 0 : Math.abs(Math.sin(S.clock * 0.08)) * 5;
      if (!close && S.clock > S.sayT + 260) say('ของเสร็จแล้วนะ มารับได้เลย!');
      if (S.reach > 26) { const g = S.job, p = handAt(hand), q = goodAt(g, p); S.job = null; S.mode = 'cheer'; S.t = 0; S.reach = 0; H.give(g, { x: CANDY.x + q.x * K, y: GY + q.y * K, rot: q.rot }); say(floss ? 'อร่อยน้า แวะมาอีกนะ!' : 'เที่ยวให้สนุกน้า!'); }
    } else {   // ดีใจ ปรบมือกระโดด แล้วกลับไปเต้น
      const w = Math.sin(t * 0.34); want = S.x; look = clamp((px - S.x) / 180, -1, 1); T.L = { x: -58 - Math.max(0, w) * 76, y: -262 - Math.max(0, w) * 40, rot: -0.5, at: 1 }; T.R = { x: 58 + Math.max(0, w) * 76, y: -262 - Math.max(0, w) * 40, rot: 0.5, at: 1 }; T.hop = Math.abs(Math.sin(t * 0.17)) * 18; T.tilt = Math.sin(t * 0.17) * 0.08;
      if (t > 110) { S.mode = 'idle'; S.act = 'dance'; S.at = 0; S.n = 0; }
    }
  }
  // ท่าทั่วไปเขียนไว้ตอนแขนสั้น: ยืดระยะมือจากไหล่ตามแขนที่ยาวขึ้น (at = ตำแหน่งเป๊ะ ไม่ยืด)
  for (const [h, s] of [['L', -1], ['R', 1]]) { const b = T[h]; if (b.at) continue; b.x = s * SHO.x + (b.x - s * SHO.x) * 1.42; b.y = SHO.y + (b.y - SHO.y) * 1.42; }
  // เดินหลังเคาน์เตอร์: เร่ง/ชะลอนุ่ม เตาะแตะตามความเร็ว
  const top = S.mode === 'make' ? 6.4 : 3.6, v = clamp((want - S.x) * (S.mode === 'make' ? 0.1 : 0.07), -top, top), pv = S.v; S.v += (v - S.v) * Math.min(1, 0.16 * dt); S.x += S.v * dt; S.walk = (S.walk || 0) + Math.abs(S.v) * dt * 0.09;
  jumpHop = Math.abs(Math.sin(S.walk * 2)) * Math.min(1, Math.abs(S.v) / 1.4) * 8;
  const e = 1 - Math.pow(0.8, dt), f = 1 - Math.pow(0.86, dt);
  for (const h of ['L', 'R']) { const a = S[h], b = T[h]; a.x += (b.x - a.x) * e; a.y += (b.y - a.y) * e; a.rot = (a.rot || 0) + ((b.rot || 0) - (a.rot || 0)) * e; a.bend += (bendOf(h === 'L' ? -1 : 1, a, a.bend) - a.bend) * e; a.grip = b.grip; }
  S.look += (look - S.look) * f; S.tilt += (T.tilt - S.tilt) * e; S.lean += (T.lean + S.v * 0.012 - S.lean) * e; S.sq += (T.sq - S.sq) * e; S.hop += (T.hop + jumpHop - S.hop) * (1 - Math.pow(0.6, dt)); S.lid += (T.lid - S.lid) * e; S.phi += ((T.phi ?? 0) - S.phi) * e;
  // เสาอากาศ: สปริงตามการขยับหัว
  const push = -(S.v - pv) * 0.09 - (S.tilt - (S.tiltP || 0)) * 1.1; S.tiltP = S.tilt; for (let i = 0; i < 2; i++) { S.antV += (-S.ant * 0.035 - S.antV * 0.07) * dt * 0.5 + push * 0.5; S.ant += S.antV * dt * 0.5; } S.ant = clamp(S.ant, -0.7, 0.7);
  if ((S.blink -= dt) < -8) S.blink = 120 + Math.random() * 160;
  const run = S.mode === 'make' && S.job?.kind === 'floss' && S.t > T_F.on && S.t < T_F.lift; S.pw = (S.pw || 0) + ((run ? 1 : 0) - (S.pw || 0)) * f; S.spin += dt * 0.42 * S.pw;
  void view;
}
const DIP = 2.55;                                             // มุมไม้ตอนจุ่มอยู่ในชาม
/** ยืนตรงไหนถึงเอื้อมหยิบกระปุกสีที่สั่งได้ */
const grabX = () => clamp(jarX(S.job.hue) - 96, WORK, 214);
const handAt = (h) => { const a = S[h], c = Math.cos(S.lean), s = Math.sin(S.lean), y = a.y + 36; return { x: S.x + (a.x * c - y * s) * BK, y: FLOOR + (a.x * s + y * c - 36 - S.hop) * BK }; };
/** ของในมือหมุน rot จากจุดจับ → กลางของ */
const goodRot = (g) => (g.kind === 'floss' ? 0.42 : 0);
const goodAt = (g, p) => (g.kind === 'floss' ? { x: p.x + Math.sin(goodRot(g)) * 62 * FLOSS_K, y: p.y - Math.cos(goodRot(g)) * 62 * FLOSS_K, rot: goodRot(g) } : { x: p.x - 16, y: p.y - 66 - KNOT * BALL_K, rot: 0 });

// ── วาด ─────────────────────────────────────────────────────────
const put = (c, x, y, k, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(k, k); f(c); c.restore(); };
const inStall = (c, p) => { c.translate(CANDY.x, GY); c.scale(K, K); void p; };
const layer = (c, key, x, y, w, h, fn) => cached(c, 'candy:' + key, CANDY.x + x * K, GY + y * K, w * K, h * K, (g) => { g.save(); inStall(g); g.lineCap = g.lineJoin = 'round'; fn(g); g.restore(); });
export const BOX = 280;   // ครึ่งความกว้างของร้าน (หน่วยเมือง)
export const CANDY_PARTS = {
  back: [-450, -466, 900, 412, (g) => stallBack(g)],
  jars: [100, -366, 330, 76, (g) => JARS.forEach((h) => shelfJar(g, h))],
  front: [-520, -440, 1040, 452, (g) => { stallFront(g); stallPosts(g); }],
  // อ่างเครื่องสายไหม (ครึ่งหลัง): ทับแขนหุ่นที่ทำท่าทางอยู่ข้าง ๆ แต่อยู่ใต้ไม้สายไหมตอนกำลังปั่น (ผู้ใช้ 25 ธ.ค. "เครื่องอยู่เลเยอร์หน้า")
  pan: [MX - 100, MY - 118, 200, 48, (g) => put(g, MX, MY, 1, 0, machineBack)],
  spindle: [MX - 30, MY - 112, 60, 36, (g) => put(g, MX, MY, 1, 0, spindle)],
  // ของบนเคาน์เตอร์อยู่หน้าแขนหุ่น (ผู้ใช้ 25 ธ.ค.) · ตอนยื่นของให้ลูกค้า แขนกับของข้ามมาอยู่หน้าถ้วยลูกโป่ง/ถาดโชว์ แต่ยังหลังถังลมเสมอ
  goods: [-400, -330, 880, 340, (g) => { put(g, CX, CY, 1, 0, cup); put(g, RX, RY, 1, 0, trayFull); }],
  tank: [TX - 40, TY - 100, 80, 110, (g) => put(g, TX, TY, 1, 0, tank)],
  machine: [MX - 100, MY - 120, 200, 132, (g) => put(g, MX, MY, 1, 0, machineFront)],
  dome: [MX - 100, MY - 195, 200, 120, (g) => put(g, MX, MY, 1, 0, dome)],
  roof: [-548, -662, 1096, 308, (g) => stallRoof(g)],
  bell: [-46, -492, 92, 88, (g) => put(g, BELL.x, BELL.y, 1, 0, roofBell)],
};
function trayFull(c) {
  for (const [x, r, s, h] of [[-52, -0.16, 'heart', 'pink'], [52, 0.16, 'cloud', 'purple'], [0, 0, 'cat', 'white']]) { c.save(); c.translate(x, -44); c.rotate(r); c.scale(0.62, 0.62); c.translate(0, -72); drawFloss(c, s, h); c.restore(); }
  tray(c);
}
function shelfJar(c, h, k = 1) { put(c, jarX(h), JAR.y, JAR.k, 0, (g) => { g.scale(2 - k, k); sugarJar(g, h); }); }
const part = (c, id) => layer(c, id, ...CANDY_PARTS[id]);
/** ลูกโป่งโชว์ในถ้วยทอง [x, y, ขนาด, แบบ, สี, หน้า] เรียงหลังไปหน้า */
const BUNCH = [[-400, -262, 0.62, 'heart', 'yellow'], [-354, -308, 0.68, 'cat', 'white', 'smile'], [-288, -298, 0.68, 'cat', 'blue', 'open'], [-268, -236, 0.6, 'star', 'yellow'], [-398, -212, 0.64, 'cat', 'purple', 'smile'], [-332, -228, 0.68, 'heart', 'pink'], [-364, -186, 0.4, 'star', 'mint']];
function bunch(c, t) {
  const at = BUNCH.map(([x, y], i) => [x + Math.sin(t * 0.021 + i * 1.3) * 3.4, y + Math.sin(t * 0.027 + i * 2.1) * 2.6, Math.sin(t * 0.021 + i * 1.3) * 0.045]);
  BUNCH.forEach(([, , k], i) => string(c, at[i][0] + at[i][2] * -KNOT * k, at[i][1] + KNOT * k, CX + (i - 3) * 3.4, CY - 25, (at[i][0] - CX) * -0.08, 1.7, '#A8705C'));
  BUNCH.forEach(([, , k, s, h, f], i) => put(c, at[i][0], at[i][1], k, at[i][2], (g) => drawBalloon(g, s, h, f)));
}
function sugar(c, hue, pw, t) {   // ใยน้ำตาลหมุนในอ่าง + ไอฟุ้ง
  if (pw < 0.02) return; c.save(); c.translate(MX, MY + PAN.y + 3); c.lineCap = 'round';
  const out = ramp(S.t, T_F.on + 4, T_F.go + 10); for (const [w, a, r] of [[17, 0.3, 62], [9, 0.36, 70], [5, 0.4, 76]]) { c.globalAlpha = pw * a * out; c.strokeStyle = HUE[hue].a; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, 20 + (r - 20) * out, (20 + (r - 20) * out) * 0.165, 0, 0, TAU); c.stroke(); }   // ปุยน้ำตาลเกาะขอบชาม
  for (let i = 0; i < 14; i++) { const r = 22 + (12 + ((i * 23) % 48)) * ramp(S.t, T_F.on + 4 + i * 2, T_F.go + 6), a = S.spin * (1 + (i % 3) * 0.16) + i * 1.9; c.globalAlpha = pw * (0.44 + 0.14 * (i % 3)); c.strokeStyle = i % 2 ? HUE[hue].b : '#FFFFFF'; c.lineWidth = 2 + (i % 3) * 1.2; c.beginPath(); c.ellipse(0, 0, r, r * 0.17, 0, a, a + 1.5); c.stroke(); }
  c.restore(); if (S.t > T_F.go + 12 && S.t < T_F.spin + 8) { const h = handAt('R'); wisps(c, hue, h.x + Math.sin(DIP) * 62 * FLOSS_K, h.y - Math.cos(DIP) * 62 * FLOSS_K, MX, MY + PAN.y + 3, 74, 12, S.spin, pw * ramp(S.t, T_F.go + 12, T_F.go + 40)); }
  c.save(); c.translate(MX, MY + PAN.y + 3); for (let i = 0; i < 4; i++) { const u = (t * 0.011 + i / 4) % 1; soft(c, Math.sin(i * 2.4 + t * 0.02) * 40, -8 - u * 34, 20 + u * 10, 9 + u * 6, HUE[hue].b, pw * 0.5 * Math.sin(u * Math.PI)); }
  c.restore();
}
/** ของในมือหุ่น (พิกัดตัวหุ่น · วาดใต้ฝ่ามือ) */
function handItem(c, side, h) {
  const t = S.t, g = S.job, r = goodRot({ kind: 'floss' }), f = FLOSS_K / BK, b = BALL_K / BK, make = S.mode === 'make';
  if (make && g?.kind === 'floss' && t < T_F.stick) {   // กระปุกน้ำตาล + ช้อนตวง
    const inL = t >= T_F.swap + 12, w = ramp(t, T_F.swap, T_F.swap + 12);
    if (t >= T_F.grab && t < T_F.toss && side === (inL ? 'L' : 'R')) put(c, S.R.x + (S.L.x + 44 - S.R.x) * w, S.R.y + 46 + (S.L.y + 44 - S.R.y - 46) * w, JK, 0, (q) => sugarJar(q, g.hue, ramp(t, T_F.open + 4, T_F.open + 18) * (1 - ramp(t, T_F.shut + 10, T_F.shut + 20)), w < 1));
    if (side === 'R' && t >= T_F.scoop[0] + 2 && t < T_F.shut + 12) {
      const u = scoopAt(t) ?? 0, fill = t >= T_F.shut ? 0 : ramp(u, 19, 27) * (1 - ramp(u, 50, 71)), rim = S.L.y + 44 + JAR.rim * JK, jx = S.L.x + 44, draw = () => put(c, h.x, h.y, 1, S.phi, (q) => spoon(q, g.hue, fill)), into = Math.abs(h.x + BOWL * Math.cos(S.phi) - jx) < 44;
      if (into) { c.save(); c.beginPath(); c.rect(-700, -900, 1400, 900 + rim); c.clip(); draw(); c.restore(); c.save(); c.beginPath(); c.rect(jx - 32, rim, 64, 70); c.clip(); c.globalAlpha *= 0.3; draw(); c.restore(); } else draw();   // ส่วนที่จุ่มอยู่เห็นลาง ๆ ผ่านแก้ว
      if (u > 47 && t < T_F.shut) grains(c, g.hue, h.x + Math.cos(S.phi) * 94 + 4, h.y + Math.sin(S.phi) * 94, (MX - S.x) / BK, PY + 4, S.clock, (u - 47) / 26);
    }
    return;
  }
  const floss = (rot, fn) => { c.save(); c.translate(h.x, h.y); c.rotate(rot); c.scale(f, f); c.translate(0, -62); fn(); c.restore(); };
  const ball = (dx, dy, k, s, hue, face) => { const w = Math.sin(S.clock * 0.05 + dx) * 0.05; string(c, h.x + dx + w * 20, h.y + dy + KNOT * k, h.x, h.y + 4, dx * -0.12, 3, '#A8705C'); c.save(); c.translate(h.x + dx, h.y + dy); c.rotate(w); c.scale(k, k); drawBalloon(c, s, hue, face); c.restore(); };
  if (S.mode === 'idle') {
    if (S.act === 'hold' && side === 'R') { const u = pop(S.at / 30); if (u > 0.05) { ball(-46 * u, -116 * u - 20, 0.86 * u, 'star', 'yellow'); ball(66 * u, -108 * u - 20, 0.86 * u, 'heart', 'pink'); ball(12 * u, -152 * u - 20, 0.98 * u, 'cat', 'mint', 'open'); } }
    if (S.act === 'offer') { const u = pop(S.at / 26), s = side === 'R' ? 1 : -1; if (u > 0.05) floss(s * r, () => { c.translate(0, 62); c.scale(u, u); c.translate(0, -62); drawFloss(c, side === 'R' ? 'cat' : 'heart', side === 'R' ? 'pink' : 'purple'); }); }
    return;
  }
  if (!g || S.mode === 'cheer') return;
  if (g.kind === 'floss' && side === 'R') {
    const up = S.mode === 'ready' ? 1 : ramp(t, T_F.spin, T_F.lift), rot = DIP + (r - DIP) * up, k = S.mode === 'ready' ? 1 : ramp(t, T_F.go + 10, T_F.spin - 4), m = S.mode === 'ready' ? 1 : pop((t - (T_F.lift - 26)) / 44);
    floss(make && t < T_F.go ? r + (DIP - r) * ramp(t, T_F.go - 12, T_F.go + 2) : rot, () => { if (m > 0.985 && m < 1.015) drawFloss(c, g.shape, g.hue); else flossGrow(c, g.shape, g.hue, k, m, S.spin * 0.6); });
  } else if (g.kind === 'balloon' && side === 'L') {
    if (make && t < T_B.fit) { if (t > T_B.down + 24) put(c, h.x, h.y + 2, b, 2.3 * ramp(t, T_B.show - 12, T_B.show + 12) + Math.sin(S.clock * 0.16) * 0.16, (q) => limp(q, g.hue)); return; }   // ลูกโป่งที่ยังไม่เป่า
    if (make && t < T_B.tie) return;
    const u = S.mode === 'ready' ? 1 : ramp(t, T_B.tie, T_B.done - 8), len = 6 + 126 * u; ball(-32 * u, -len - KNOT * b, b, g.shape, g.hue);
  }
}
function inflating(c) {   // ลูกโป่งบนหัวถังลม: พองเป็นจังหวะ
  if (S.mode !== 'make' || S.job.kind !== 'balloon' || S.t >= T_B.tie || S.t < T_B.fit) return;
  if (S.t < T_B.puff[0] + 5) { const u = S.t - T_B.fit, s = 1 - ramp(S.t, T_B.puff[0], T_B.puff[0] + 5); put(c, TX, TY + NOZ + 3, BALL_K * s, 2.3 + Math.sin(u * 0.5) * 0.3 * Math.exp(-u * 0.06), (g) => limp(g, S.job.hue)); if (S.t < T_B.puff[0]) return; }
  const t = S.t, lv = [0.2, 0.46, 0.74, 1], n = T_B.puff.filter((p) => t >= p).length, p = T_B.puff[n - 1], k = n ? lv[n - 1] + (lv[n] - lv[n - 1]) * pop((t - p) / 34) : 0, w = n ? Math.sin((t - p) * 0.4) * Math.exp(-(t - p) * 0.08) * 0.12 : 0;
  put(c, TX, TY + NOZ + 3, BALL_K * k, 0, (g) => { g.scale(1 + w, 1 - w); g.translate(0, -KNOT - 4); drawBalloon(g, S.job.shape, S.job.hue); });
}
/** ร้านทั้งหลัง (เรียกในชั้นฉาก ก่อนม่านแสงกลางคืน) */
export function drawCandyShop(c, camX, vw, t) {
  if (CANDY.x + BOX < camX || CANDY.x - BOX > camX + vw) { if (CANDY.x + 1100 > camX && CANDY.x - 1100 < camX + vw) warm(c); return; }
  part(c, 'back'); c.save(); inStall(c); c.lineCap = c.lineJoin = 'round';
  const walk = S.walk || 0, st = Math.min(1, Math.abs(S.v) / 1.2) * 12, happy = S.mode === 'cheer' || S.act === 'offer' || (S.mode === 'ready' && S.reach > 4), sq = S.mode === 'make' && S.job.kind === 'balloon' && S.t > T_B.fit && S.t < T_B.tie;
  const o = { look: S.look, tilt: S.tilt, lean: S.lean, squash: S.sq, hop: S.hop, ant: S.ant + Math.sin(S.clock * 0.09) * 0.1, L: S.L, R: S.R, items: handItem, step: [Math.max(0, Math.sin(walk * 4)) * st, Math.max(0, -Math.sin(walk * 4)) * st], face: happy ? 'happy' : sq ? 'wow' : S.blink < 0 ? 'blink' : 'open', mouth: S.sayT > S.clock ? 0.45 + 0.45 * Math.abs(Math.sin(S.clock * 0.24)) : sq ? 0.25 : 0.72 };
  const bot = (p) => put(c, S.x, FLOOR + S.duck * DUCK, BK, 0, (g) => drawBot(g, { ...o, squash: S.sq + S.duck * 0.12, part: p }));
  // กระปุกบนชั้น: ใบที่หยิบไปหายจากชั้นจริง โยนกลับแล้วเด้งดึ๋งเข้าที่
  const jt = S.mode === 'make' && S.job.kind === 'floss' ? S.t : -1, gone = jt >= T_F.grab && jt < T_F.land, floss = S.job?.kind === 'floss', make = S.mode === 'make';
  if (jt >= T_F.grab && jt < T_F.land + 24) for (const h of JARS) { if (h !== S.job.hue) shelfJar(c, h); else if (!gone) shelfJar(c, h, 1 - Math.sin((jt - T_F.land) * 0.5) * Math.exp(-(jt - T_F.land) * 0.14) * 0.22); }
  else { c.restore(); part(c, 'jars'); c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; }
  const low = S.duck > 0.03 || (make && floss && S.t > T_F.toss + 3 && S.t < T_F.toss + 24);   // มืออยู่ใต้เคาน์เตอร์ = แขนอยู่หลังเคาน์เตอร์
  if (S.duck > 0.001) { c.beginPath(); c.rect(-520, -700, 1040, 630); c.clip(); }
  bot('body'); if (low) bot('arms'); c.restore();
  part(c, 'front');
  // กำลังปั่น: ไม้กับสายไหมอยู่ในอ่าง (หลังขอบหน้า) แต่แขนพาดข้ามขอบอ่าง จึงต้องวาดแขนหลังเครื่อง
  // ยกพ้นอ่างแล้วจนส่งถึงมือลูกค้า = ทั้งแขนทั้งสายไหมอยู่หน้าฝาแก้ว
  const over = floss && make && S.t >= T_F.toss + 24, prep = floss && make && S.t >= T_F.grab + 5 && S.x < WORK + 14 && S.t <= T_F.toss + 3, out = floss && (S.mode === 'ready' || (over && S.t > T_F.spin + 20));
  const front = (p) => { c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; put(c, S.x, FLOOR, BK, 0, (g) => drawBot(g, { ...o, ...p, part: 'arms' })); c.restore(); };
  const give = S.job && (out || (!floss && (S.mode === 'ready' || (S.t >= T_B.up && !low))));   // ถือลูกโป่ง/ประคองหัวสูบ = แขนอยู่หน้าพวงลูกโป่ง หลังถังลม
  const arms = () => { c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; bot(over ? 'items' : 'arms'); c.restore(); };
  if (!give && !over && !prep && !low) arms();
  if (make && floss && S.t >= T_F.toss && S.t < T_F.land) {   // กระปุกลอยกลับไปที่ชั้น
    const u = (S.t - T_F.toss) / (T_F.land - T_F.toss), x0 = S.x + JX * BK, y0 = FLOOR + (LH.y + 44) * BK, x1 = jarX(S.job.hue), v = 1 - u, bz = (a, b, d, e) => v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * e, x = bz(x0, x0 + 78, x1 - 8, x1), y = bz(y0, y0 - 12, JAR.y - 104, JAR.y);   // โค้งออกขวา ไม่ผ่านหน้าน้อง
    c.save(); inStall(c); put(c, x, y, JAR.k, 0, (g) => { g.translate(0, -30); g.rotate(ease(u) * TAU); g.translate(0, 30); sugarJar(g, S.job.hue, 0, true); }); c.restore();
  }
  part(c, 'pan'); if (make && floss) { c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; sugar(c, S.job.hue, S.pw || 0, t); c.restore(); }
  const behind = over && !give && S.back && S.t >= T_F.go;   // ก้อนสายไหมวนไปด้านหลังหัวหมุน
  if (behind) arms(); part(c, 'spindle'); if (!give && over && !behind) arms();
  part(c, 'machine'); if (prep) front({});
  if (over && !out) front({ bare: 1 });
  c.save(); if (S.lid > 0.004) { const x = CANDY.x + (MX + 88) * K, y = GY + (MY + PAN.y - 2) * K; c.translate(x, y); c.rotate(S.lid * 1.12); c.translate(-x, -y); } if (S.lid > 0.004) { inStall(c); c.translate(MX, MY); dome(c); } else part(c, 'dome'); c.restore();
  part(c, 'goods'); c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; bunch(c, S.sway); c.restore();
  if (give) front({});
  part(c, 'tank'); c.save(); inStall(c); c.lineCap = c.lineJoin = 'round'; inflating(c); c.restore();
  part(c, 'roof');
  const w = Math.sin(t * 0.045) * 0.09; c.save(); c.translate(CANDY.x, GY + BELL.y * K); c.rotate(w); c.scale(K, K); roofBell(c); c.restore();
  if (performance.now() - litT < 500) keepLit(c);
}
// ── ในร้านสว่างตอนกลางคืน (ผู้ใช้ 25 ธ.ค. "ในร้านมืดเกิน") ──
//   ถ่ายช่องร้านก่อนม่านกลางคืนทับ แล้วแปะกลับหลังม่าน = เห็นหุ่นกับของในร้านชัดเหมือนเปิดไฟ · ขอบบนจางใต้ชายผ้า
const OPEN = [-431, -398, 862, 272]; let litT = -1e9, lit = null;   // litT = เวลาจริงล่าสุดที่ไฟกลางคืนถูกวาด
function keepLit(c) {
  const m = c.getTransform(), k = m.a, w = Math.ceil(OPEN[2] * K * k), h = Math.ceil(OPEN[3] * K * k), x = Math.round((CANDY.x + OPEN[0] * K) * k + m.e), y = Math.round((GY + OPEN[1] * K) * k + m.f);
  if (!lit || lit.cv.width !== w || lit.cv.height !== h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0.02, 'rgba(0,0,0,0)'); f.addColorStop(0.15, '#000'); lit = { cv, g, f }; }
  const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(c.canvas.width, x + w), y1 = Math.min(c.canvas.height, y + h), { g, cv, f } = lit;
  lit.at = [(x - m.e) / k, (y - m.f) / k, w / k, h / k]; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); if (x1 <= x0 || y1 <= y0) return;
  g.drawImage(c.canvas, x0, y0, x1 - x0, y1 - y0, x0 - x, y0 - y, x1 - x0, y1 - y0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, w, h);
}
/** ร้านย่อบนแผนที่ (ฐานกลางร้าน = จุดกำเนิด · หน่วยเมือง) — ชิ้นเดียวกับในเมือง มีน้องหุ่นยืนโบกมือ */
export function drawCandyMini(c) {
  const o = { L: REST.L, R: { x: 196, y: -334, rot: 0.2 }, tilt: 0.06 }, bot = (part) => put(c, -60, FLOOR, BK, 0, (g) => drawBot(g, { ...o, part })), draw = (id) => CANDY_PARTS[id][4](c);
  c.save(); c.scale(K, K); c.lineCap = c.lineJoin = 'round';
  draw('back'); draw('jars'); bot('body'); draw('front'); bot('arms'); for (const id of ['pan', 'spindle', 'machine', 'dome', 'goods', 'tank']) draw(id); bunch(c, 0); draw('roof'); draw('bell');
  c.restore();
}
let warmed = 0;
/** อยู่ใกล้ร้านแต่ยังไม่เข้าจอ: วาดชิ้นใหญ่เก็บไว้ทีละชิ้นต่อเฟรม (เดินมาถึงแล้วไม่สะดุด) */
function warm(c) { const ids = Object.keys(CANDY_PARTS), id = ids[warmed++ % ids.length]; c.save(); c.beginPath(); c.rect(0, 0, 0, 0); c.clip(); part(c, id); c.restore(); }

/** คำพูดหุ่น (วาดหลังม่านแสง ให้อ่านออกตอนกลางคืน) */
export function stallTalk(c, camX, vw) {
  if (S.sayT <= S.clock || CANDY.x + BOX < camX || CANDY.x - BOX > camX + vw) return;
  const u = Math.min(1, (S.sayT - S.clock) / 12); c.save(); c.globalAlpha = u; c.font = '700 11.5px Mali, sans-serif'; const w = c.measureText(S.say).width + 22, x = clamp(CANDY.x + S.x * K, camX + w / 2 + 8, camX + vw - w / 2 - 8), y = GY + (FLOOR + S.duck * 120 - 478 * BK - S.hop * BK) * K - 24;
  c.fillStyle = 'rgba(120,60,110,.2)'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 26, 13); c.fill();
  c.fillStyle = 'rgba(255,253,250,.97)'; c.beginPath(); c.roundRect(x - w / 2, y - 13, w, 26, 13); c.moveTo(x - 6, y + 12); c.lineTo(x, y + 20); c.lineTo(x + 6, y + 12); c.fill();
  c.fillStyle = '#B23A72'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S.say, x, y + 1); c.restore();
}
/** ไฟกลางคืน: ไฟอุ่นในร้าน + ใต้ชายคา (เรียกจาก town-districts.js drawDistrictLights) */
export function drawCandyLights(c, camX, vw, t, a, glow) {
  if (CANDY.x + BOX < camX || CANDY.x - BOX > camX + vw) return;
  const at = (x, y, w, h, col, k) => glow(c, CANDY.x + x * K, GY + y * K, w * K, h * K, col, k * a);
  if (lit?.at && performance.now() - litT < 500) { c.save(); c.globalAlpha = Math.min(1, 0.82 * a); c.drawImage(lit.cv, ...lit.at); c.restore(); }
  litT = performance.now();
  for (const x of [-300, -100, 100, 300]) at(x, -366, 92, 48, '255,226,160', 0.5 + 0.04 * Math.sin(t * 0.05 + x));   // ไฟซ่อนใต้ชายผ้า สว่างทั้งในร้าน
  at(0, -270, 440, 130, '255,214,160', 0.16); at(0, -136, 470, 26, '255,226,170', 0.3); at(0, 6, 490, 40, '255,196,120', 0.55);
}
export const stallDebug = { S, makeGood, set: (act) => { S.mode = 'idle'; S.act = act; S.at = 40; S.n = IDLE.findIndex((x) => x[0] === act); } };

