/**
 * ลูกสมุนป่วนจากด่าน 2–4 ลงสนามบอสด่าน 5 (ผู้ใช้ 2 ม.ค. 2027 "เอามินิบอสป่วนลงสนามในด่านที่ 5 ใส่สกิลให้เข้ากับตัวน้อง ๆ")
 *   mage   เจ้าปลีกล้วย      ร่ายเวทลงพื้น วงม่วงลูกศรขึ้น = กระโดด ลูกศรลง = หมอบ · หลบติดกันครบ = เวทย้อนไปพันตัวมันเอง
 *   flyer  เจ้ากล้วยจอมบิน   เกาะหัวให้น้องวิ่งช้า แล้วบินขึ้นไปทิ้งกล้วยยักษ์ = กระโดดข้าม · ลงมายั่ว = กระโดดตะปบ
 *   guard  เจ้ากล้วยยาม      เป่าแตรปล่อยคลื่น ฟ้า = กระโดด ชมพู = หมอบ เขียว = วิ่งต่อ · หลบครบ = แตรระเบิดใส่ตัวเอง กระเด็นข้ามหัวราชา
 * (ตัวอ้วนของด่าน 1 อยู่ใน throne-gang.js แล้ว: thief ball tower)
 * เป็นตัวเดียวกับในด่าน ใช้คลาสเดิมทั้งหมด (blossom-mage.js leaf-flyer.js horn-guard.js) ไฟล์นี้แค่จำลองสนามให้ แล้วเปลี่ยนจังหวะตามตาราง MINI
 * ชนะ = ทำดาวความหวังหล่น · แพ้หรือหมดรอบ = มันกลับไปเอง ไม่เสียอะไรเพิ่ม · โดนของมัน = เสียหัวใจตามกติกาบอส
 */
import { GROUND_Y as G } from './config.js';
import { BlossomMage } from './blossom-mage.js';
import { LeafFlyer } from './leaf-flyer.js';
import { HornGuard } from './horn-guard.js';
import { CAT_FACE, clamp, touching } from './minion-kit.js';
import { blossomReady, loadBlossom } from './render/blossom-mage.js';
import { flyerReady, loadFlyer } from './render/leaf-flyer.js';
import { guardReady, loadGuard } from './render/horn-guard.js';
import { loadTraps, trapsReady } from './render/blossom-trap.js';
import { drawObstacleFronts, drawObstacles } from './render/entities.js';
import { drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';

/**
 * ตัวเลขทั้งหมดที่ปรับได้ — เวลาเป็นเฟรม (60 = 1 วินาที) ตำแหน่งเป็นพิกเซลบนจอ (กว้าง 960 · น้องอยู่ที่ 220)
 *   base = ปกติ · rage = ตอนบอสโกรธ (เฟส 4–5) · short = มาพร้อมท่าอื่นแบบรุมสองท่า (เฟส 5) — เขียนเฉพาะค่าที่ต่างจาก base
 */
export const MINI = {
  boss: 838,          // ราชากล้วยถอยไปยืนสั่งการตรงนี้ เว้นที่ให้ลูกสมุน (ปกติยืน 760)
  stars: 2,           // ชนะแล้วได้ดาวกี่ดวง
  mage: {
    // need = หลบติดกันกี่ครั้ง · casts = ร่ายมากสุดกี่ครั้ง · hits = โดนครบเท่านี้มันได้ใจกลับไปเอง · at/drop = ที่ยืน/จุดที่เวทลงพื้น · warn = วงเตือนก่อนกับดักผุด · gap/calm = พักก่อนร่ายครั้งต่อไป
    base: { at: 656, drop: 612, need: 3, casts: 5, hits: 2, warn: 24, gap: 26, calm: 6, laugh: 46, gather: 20, tied: 84 },
    rage: { warn: 20, gap: 16, calm: 2 },
    short: { need: 2, casts: 3, hits: 1, gap: 14, calm: 2, tied: 60 },
  },
  flyer: {
    // rounds = ทิ้งกล้วยรอบละกี่ลูก · passes = ลงมายั่วกี่รอบ · cling + orbit + nag = เวลาที่เกาะหัว · slow = โลกช้าเหลือเท่าไหร่ตอนเกาะ · high/top = บินสูงแค่ไหน/กล่องคำพูดสูงสุด (หลบแถบดาวด้านบน)
    base: { high: 170, top: 88, rounds: [1, 2], passes: 2, swoop: 54, cling: 46, orbit: 50, nag: 22, slow: 0.55, up: 36, laugh: 32, hold: 42, back: 28 },
    rage: { rounds: [2, 2], hold: 36, hang: 54 },
    short: { rounds: [2], passes: 1, laugh: 24, quick: true },          // quick = ไม่เกาะหัว แตะหัวแล้วบินขึ้นเลย
  },
  guard: {
    // need = หลบครบกี่ครั้ง · casts = เป่ามากสุดกี่ครั้ง · hits = โดนครบเท่านี้มันเลิก · speed/faster = คลื่นเร็วเท่าไหร่ เร็วขึ้นทีละเท่าไหร่ · inhale = สูดลมนานเท่าไหร่ (ช่วงที่เห็นแถบเตือน) · hint = ป้ายบอกท่าหลบอยู่ตรงไหน
    base: { at: 646, hint: 396, need: 3, casts: 5, hits: 2, speed: 8.2, faster: 0.35, halt: 46, inhale: 46, blow: 24, laugh: 40, angry: 54, suck: 52, jam: 38, shock: 30, bye: 56 },
    rage: { speed: 9.2, inhale: 40 },
    short: { need: 2, casts: 3, hits: 1, halt: 34, angry: 40, suck: 40 },
  },
};
/** บทพูดเฉพาะสนามบอส (ที่เหลือใช้บทเดียวกับในด่าน) */
const LINES = {
  mage: { peek: 'ท่านราชา ข้ามาช่วยแล้ว!', flee: 'ท่านราชา ช่วยข้าด้วย!' },
  flyer: { hello: 'ท่านราชา จอมบินมาแล้ว!' },
  guard: { halt: 'หยุด! ห้ามแตะท่านราชา!', bye: 'ชิ! ท่านราชาจัดการเองนะ!', proud: 'ท่านราชา ดูข้าสิ เก่งไหม!' },
};
/** คำใบ้ตอนเจอครั้งแรก — มาตัวเดียวไม่ต้องมีป้าย (เจอมาแล้วในด่าน 2–4 และมีลูกศรกับกล่องคำพูดของตัวเอง) */
export const MINI_HINTS = {
  'mage+ball': 'รุมสองท่า: หลบเวท แล้วระวังลูกบอล!', 'flyer+crate': 'รุมสองท่า: ข้ามเปลือกกล้วย แล้วกระโดดข้ามลัง!', 'guard+vine': 'รุมสองท่า: หลบคลื่นแตร แล้วรีบหมอบ!',
};

const UNIT = {
  mage: { Unit: BlossomMage, ready: () => blossomReady() && trapsReady(), out: ['gone'] },
  flyer: { Unit: LeafFlyer, ready: flyerReady, out: ['flee', 'leave'] },
  guard: { Unit: HornGuard, ready: guardReady, out: ['flee', 'leave'] },
};
export const MINI_IDS = Object.keys(UNIT);
/** เตรียมภาพทีละตัว (อบรวดเดียวสามตัวแล้วสะดุด) · เล่นต่อมาจากด่าน 2–4 = มีอยู่แล้ว */
let loading = null;
export const loadMini = () => (loading ??= loadBlossom().then(loadTraps).then(loadFlyer).then(loadGuard).catch((e) => { loading = null; throw e; }));

const FLY = 30;          // ดาวกระเด็นจากตัวมันลงมาถึงที่กี่เฟรม

/** @param E เครื่องมือกลางจาก throne-team.js + { particles, lives } ของเกม */
export function miniKinds({ PX, play, fx, shake, hurt, particles, lives }) {
  /** สนามจำลองให้ลูกสมุนยืน: กล้อง น้อง หัวใจ ของจริง · สิ่งกีดขวางมีแต่ของที่มันวางเอง */
  function arena(S) {
    const level = { obstacles: [], hazards: [], pits: [], plats: [], fishes: [], theme: 'banana' };
    const g = { level, particles, player: S.P, weekly: { startX: 0, gladeX: null, pickups: [], stage: { end: Infinity } }, get camera() { return S.cam; }, get lives() { return lives(); }, get shake() { return S.shake; }, set shake(v) { shake(v); } };
    return { g, sound: play, caught: 0, loose: [], kindAt: () => 0, get cx() { return PX + (S.gx || 0); }, get midY() { return S.P.y - 36; } };
  }
  const kind = (id) => {
    const { Unit, ready, out } = UNIT[id], T = MINI[id];
    return {
      ready, boss: MINI.boss, chained: 'short',
      make: (rage, mode = rage ? 'rage' : 'base') => ({ id, f: 0, rules: { ...T.base, ...T[mode], arena: true, lines: LINES[id] }, drops: [] }),
      /** เจอตัวน้องช้าลงอยู่ = เดินด้วยเวลาจริง (drift) ไม่งั้นมันจะช้าตามโลกไปด้วย */
      drift(m, dt) { if (m.unit?.onHead) m.unit.step(dt); },
      step(m, S, B) {
        m.f++; const u = m.unit ??= begin(m, S), { level } = u.g;
        for (const o of [...level.obstacles, ...level.hazards]) if (S.inv <= 0 && touching(u.g, o)) { hurt(); fx('hit', PX + 14, S.P.y - 30); break; }          // กล่องชนชุดเดียวกับในด่าน
        m.drops = m.drops.filter((d) => { if (++d.t < FLY) return true; B.stars.push({ x: d.x, y: d.y, ft: HOPE_FALL.T + 12, seed: d.seed }); return false; });
        if (u.st === 'flung' && !m.bonk && u.x > B.x - 46) { m.bonk = true; B.hitT = 0; shake(7); play('mobStomp'); fx('hit', B.x - 30, G - 120); }          // กระเด็นไปกระแทกหัวราชา
        return (u.onHead ? false : u.step(1)) && !m.drops.length;
      },
      past: (m) => !!m.unit && out.includes(m.unit.st),
      back(c, m, S, tt) { const u = m.unit; if (!u) return; drawObstacles(c, u.g.level.obstacles, S.cam, 'banana'); u.draw(c); drops(c, m, tt); },
      front(c, m, S) { const u = m.unit; if (!u) return; u.drawFront(c); drawObstacleFronts(c, u.g.level.obstacles, S.cam); },
      /** iPad: ส่วนที่บินอยู่เหนือขอบบน */
      roof: id === 'flyer' ? (c, m) => m.unit?.body(c) : undefined,
    };
  };
  function begin(m, S) {
    const train = arena(S);
    m.rules.give = (x, y) => { for (let i = 0; i < MINI.stars; i++) m.drops.push({ t: -i * 5, x0: x, y0: y, x: clamp(x, 470, 700) + i * 84, y: G - 55, seed: i * 1.7 + m.f }); play('hopeStarDrop'); };
    const u = new UNIT[m.id].Unit(train, m.rules); if (m.rules.quick) u.quick = true; return u;
  }
  /** ดาวที่มันทำหล่น: กระเด็นโค้งลงมารอให้น้องวิ่งเก็บ */
  function drops(c, m, tt) {
    for (const d of m.drops) { if (d.t < 0) continue; const k = d.t / FLY, x = d.x0 + (d.x - d.x0) * k, y = d.y0 + (d.y - d.y0) * k - Math.sin(k * Math.PI) * 74; drawHopeStarFall(c, x, y, HOPE_FALL.T + 60, tt, d.seed, 13 * Math.min(1, 0.4 + k * 1.2)); }
  }
  return Object.fromEntries(MINI_IDS.map((id) => [id, kind(id)]));
}
/** หน้าของน้องตอนเจอตัวป่วน (ชุดเดียวกับในด่าน) */
export const faceFor = (unit) => CAT_FACE[unit?.face] || null;
