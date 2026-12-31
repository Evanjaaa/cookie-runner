// src/home-manee.js
// ─────────────────────────────────────────────────────────────
// นิสัยของน้องไข่มุก (แมวขาวมณีตาสองสี) บนหน้าแรก — แบ่งสองกอง (ผู้ใช้ 22 ธ.ค.) ดูท้ายส่วนท่า:
//   MANEE_IDLES = ทำเองตอนไม่มีใครแตะ · MANEE_TAPS = ตอบตอนถูกแตะตัว (แทนท่าแตะของน้องส้มทั้งหมด)
// (ผู้ใช้ 22 ธ.ค. — โครงตัว/ท่าอื่นเหมือนน้องส้มทุกอย่าง ต่างกันแค่ "นิสัยตอนยืน")
//
// นิสัยที่ใช้อ้างอิง: อยากรู้อยากเห็น ขี้เล่น ฉลาด ช่างคุย ขี้อ้อน — ท่าทางนุ่มนวลแบบแมวสาว
//   จังหวะ: ตาไปก่อน → หัวตาม → หางตามทีหลัง · ทุกท่ามีเตรียมตัวและคลายตัว ไม่มีการหยุดกึก
//   ผู้ใช้ 22 ธ.ค.: "ไม่ต้องขยับแขน" — ตัวกับแขนนิ่งเท่ากันสองข้างทุกท่า (armStill) ขยับแค่ ตา หัว หู (หางพลิ้ว)
//     หันหน้าใช้ headTurn เท่านั้น ห้ามใช้ turn (หันทั้งตัว แขนข้างไกลหดสั้น) · ห้ามใส่ knead / tada / chinR / paw / lean
//     ยกเว้นที่ผู้ใช้สั่ง: มองผีเสื้อ = ยกอุ้งเท้าขวาแตะด้วยท่าโบกมือของน้องส้ม (wave) · คลอเคลีย = นั่งโยกตัว (symArms + lean) · เลียขน = นั่งยกอุ้งเท้ามาเลีย (paw + lick จากไฟล์ท่าเลียของโมจิ) · หัวเราะ = นั่ง ตัวสั่นนิด ๆ ตอนขำ (sit + lean/dx/sy) · ส่งหัวใจ = ท่าเดียวกับน้องส้ม
//
// รูปร่าง (shape) ใช้ช่องเดียวกับ src/home-moves.js ทุกช่อง — ใส่ได้ทุกชุดเหมือนท่าอื่น
//   ทิศ: tilt + เอียงขวา · gaze/pupilX + มองขวา · gazeY/pupilY − มองขึ้น · headTurn − หันขวา
//   ear − = หูกางออก (−.3 ตั้งใจฟัง · −.9 หูเครื่องบิน งอน)
// prop(t) = ของประกอบที่น้องเล่นด้วย { kind, x, y, ... } หน่วยตัวแมว (x จากกลางตัว · y สูงจากเท้า)
//   ตาน้องมองตามตำแหน่งจริงของของชิ้นนั้น จึงไม่มีทางมองผิดที่
// ─────────────────────────────────────────────────────────────
import { E, track, env, swayWig, HOME_MOVES } from './home-moves.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const S = Math.sin;
/** เด้งนุ่มขึ้น-ลงหนึ่งที: 0→1→0 กลางที่ f กว้างข้างละ w */
const pulse = (t, f, w) => { const u = Math.abs(t - f) / w; return u >= 1 ? 0 : E.io(1 - u); };
/** ออกตัวนุ่ม แล้วเลยเป้านิดเดียวก่อนนิ่ง (แมวสาว — ไม่พุ่งกระตุกแบบ E.back) */
const B = (u) => E.back(u ** 1.5);
/** แกว่งจนนิ่งหลังเฟรม f (ก่อนหน้านั้น = 0) */
const ring = (t, f, amt, freq, damp) => (t < f ? 0 : amt * S((t - f) * freq) * Math.exp(-(t - f) * damp));
/** กะพริบตาที่เฟรม f (กลบตอนเปลี่ยนอารมณ์ตา) · slow = กะพริบช้าแบบแมวบอกรัก */
const blink = (t, f, w = 5) => (Math.abs(t - f) < w ? 1 : 0);
const slowBlink = (t, a, b) => env(t, a, a + 13, b - 15, b);
/** หูกระดิกเร็ว ๆ สองที เริ่มที่ f */
const twitch = (t, f, amt = 0.42) => -amt * (pulse(t, f + 4, 5) + 0.7 * pulse(t, f + 14, 5));
/** สะบัดหางหนึ่งทีแล้วแกว่งค้างจนนิ่ง */
const flick = (t, f, amt = 1.1) => ring(t, f, amt, 0.3, 0.055);
/** มองจุด (x, y) ในหน่วยตัว: ตาไปเต็ม หัวหันตาม · w = น้ำหนัก */
function look(eye, head, w = 1) {
  const e = [clamp(eye[0] / 34, -1, 1), clamp((40 - eye[1]) / 30, -1, 1)], h = [clamp(head[0] / 34, -1, 1), clamp((40 - head[1]) / 30, -1, 1)];
  return { gaze: e[0] * 0.6 * w, gazeY: e[1] * 0.6 * w, pupilX: e[0] * 0.24 * w, pupilY: e[1] * 0.2 * w, headTurn: -h[0] * 0.42 * w, tilt: h[0] * 0.09 * w };
}
/** เส้นทางโค้งต่อเนื่องผ่านจุด [[เฟรม, x, y], ...] (Hermite — ความเร็วต่อเนื่อง ไม่หักมุมที่จุด) */
function path(t, K) {
  if (t <= K[0][0]) return [K[0][1], K[0][2]];
  const n = K.length - 1;
  if (t >= K[n][0]) return [K[n][1], K[n][2]];
  let i = 0;
  while (t > K[i + 1][0]) i++;
  const m = (j, d) => { const a = K[Math.max(0, j - 1)], b = K[Math.min(n, j + 1)]; return (b[d] - a[d]) / (b[0] - a[0]); };
  const A = K[i], B = K[i + 1], h = B[0] - A[0], u = (t - A[0]) / h, u2 = u * u, u3 = u2 * u;
  return [1, 2].map((d) => (2 * u3 - 3 * u2 + 1) * A[d] + (u3 - 2 * u2 + u) * h * m(i, d) + (3 * u2 - 2 * u3) * B[d] + (u3 - u2) * h * m(i + 1, d));
}

// ── ท่ายืน: ตัวกับแขนนิ่ง แต่หน้าไม่เคยนิ่ง ──
// มองไปรอบ ๆ เป็นช่วง ๆ (ช่างสังเกต) · หัวเอียงช้า ๆ · หูกระดิก · หางพลิ้วเป็นตัว S แล้วสะบัดปลายนาน ๆ ที
const rnd = (n) => { const v = S(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const GLANCE = 170;   // เฟรมต่อหนึ่งจุดที่มอง
const glance = (n) => { const r = rnd(n); return r < 0.45 ? [0, 0] : [(rnd(n + 0.3) - 0.5) * 1.6, (rnd(n + 0.7) - 0.65) * 0.8]; };   // เกือบครึ่งหนึ่งมองคนดู
export function maneeStand(t) {
  const n = Math.floor(t / GLANCE), f = t - n * GLANCE, A = glance(n - 1), B = glance(n);
  const e = E.out(clamp(f / 14, 0, 1)), h = E.io(clamp((f - 5) / 34, 0, 1));
  const at = (u, d) => A[d] + (B[d] - A[d]) * u;
  const s = t / 60, tw = 40 + rnd(n + 0.5) * 90;
  return {
    armStill: 1, standIdle: 1,   // standIdle = ยืนเฉย ไม่ได้เล่นท่า → หน้าที่ผู้เล่นแต่งไว้ (ตา+ปาก) ใช้เต็ม
    tilt: 0.04 * S(s * 0.62 + 0.9) + at(h, 0) * 0.07,
    headTurn: -at(h, 0) * 0.32,
    gaze: at(e, 0) * 0.5, gazeY: at(e, 1) * 0.5, pupilX: at(e, 0) * 0.16, pupilY: at(e, 1) * 0.12,
    ear: -0.06 + (rnd(n + 0.9) < 0.6 ? twitch(f, tw, 0.34) : 0),
    wag: 0.3 * S(s * 1.25) + (rnd(n + 0.2) < 0.45 ? flick(f, tw + 12, 0.8) : 0),
  };
}

// ═════ ท่าประจำนิสัย ═════

/** 1. ผีเสื้อ (อยากรู้อยากเห็น) — ยืนนิ่ง หัวกับตามองตามผีเสื้อ → มันมาเกาะบนหัว หาไม่เจอ → บินมาตรงหน้า ยกอุ้งเท้าแตะเบา ๆ (ท่าโบกมือ) → บินจากไป ยิ้มตาม */
const FLY = [[0, 66, 50], [44, 34, 62], [84, 4, 74], [120, -27, 58], [152, -10, 66], [172, 0, 60], [268, 0, 60], [290, 17, 70], [316, 34, 50], [331, 30, 37], [342, 34, 45], [353, 30, 36.5], [365, 34, 46], [379, 30, 37], [391, 35, 44], [408, 43, 62], [432, 37, 80], [474, 74, 96]];   // 316–391 = วนอยู่ปลายอุ้งเท้า โดนแตะแล้วหลบขึ้น
const flyAt = (t) => {
  const p = path(t, FLY), sit = env(t, 164, 174, 264, 274), w = 1 - sit;
  return [p[0] + S(t * 0.21) * 1.6 * w, p[1] + S(t * 0.47) * 1.3 * w, sit];
};
const BUTTERFLY = {
  id: 'butterfly', name: 'มองผีเสื้อ', dur: 510,
  voices: [[24, 'chirp'], [236, 'mew'], [392, 'startle'], [452, 'trill']],
  fx: [],
  prop: (t) => {
    const [x, y, sit] = flyAt(t), tilt = BUTTERFLY.shape(t).tilt;
    const v = flyAt(t + 2);
    return { kind: 'butterfly', x: x + S(tilt) * 26 * sit, y, sit, flap: t * (sit > 0.5 ? 0.09 : 0.62), rot: clamp((v[0] - x) * 0.12, -0.5, 0.5) * (1 - sit) + tilt * sit, a: env(t, 0, 22, 446, 474) };
  },
  shape(t) {
    const seen = clamp(env(t, 12, 26, 164, 176) + env(t, 272, 284, 462, 484), 0, 1);
    const L = look(flyAt(t - 3), flyAt(t - 13), seen);
    // ผีเสื้อเกาะหัว: มองขึ้น → หาซ้าย → หาขวา → เอียงหัวงง
    const up = env(t, 170, 180, 194, 204), K = [[190, 0], [204, -1], [218, -1], [236, 1], [250, 1], [262, 0]], seek = track(t, K), seekH = track(t - 8, K);
    const puzz = env(t, 222, 238, 256, 270), smile = t > 458 && t < 496;
    // แตะผีเสื้อสามที — แตะ ๆ หยุด ๆ ไม่ตะปบ · ready = ค่อย ๆ ยกแขนไปรอท่าโบกมือก่อนสลับ (และวางลงหลังจบ) · หางหยุดแกว่งช่วงสลับ
    const up2 = t >= 312 && t < 416, bat = up2 ? track(t, [[312, 0.03], [330, 0.95, E.out], [340, 0.62], [352, 1, B], [364, 0.66], [378, 1.04, B], [392, 0.9], [416, 0.03]]) : 0;
    const ready = up2 ? 0 : t < 312 ? track(t, [[298, 0], [312, 1]]) : track(t, [[416, 1], [432, 0]]), calm = 1 - Math.max(pulse(t, 312, 18), pulse(t, 416, 18));
    return {
      armStill: 1,
      gaze: L.gaze + seek * 0.6, gazeY: L.gazeY - up * 0.7, pupilX: L.pupilX + seek * 0.22, pupilY: L.pupilY - up * 0.26,
      headTurn: L.headTurn - seekH * 0.36, tilt: L.tilt + seekH * 0.07 + puzz * 0.15 + (smile ? 0.05 * pulse(t, 478, 20) : 0),
      wave: bat, waveReady: ready, waveT: S(t * 0.2) * 0.5 * env(t, 312, 328, 398, 415), noBlink: env(t, 280, 290, 390, 400) > 0.5 ? 1 : 0,
      ear: -0.34 * seen + twitch(t, 180, 0.3) + twitch(t, 254, 0.5) + twitch(t, 394, 0.4),
      mouth: 0.4 * pulse(t, 240, 9), shut: blink(t, 458) || blink(t, 497) ? 1 : 0, mood: smile ? 'happy' : '',
      wag: (0.55 * S(t * 0.075) + flick(t, 262, 0.9)) * calm + 0.4 * S(t * 0.2) * env(t, 440, 460, 490, 508),
    };
  },
};

/** 2. ช่างคุย — หมอบเก็บแขนเป็นก้อนขนมปัง แต่หน้ายังคุยไม่หยุด: เล่าซ้าย เล่าขวา เอียงหัวรอคำตอบ คุยต่อ แล้วกะพริบตาช้า ๆ (แมวบอกรัก) */
const WORDS = [[62, 9, 0.78], [79, 8, 0.5], [94, 7, 0.7], [128, 8, 0.58], [143, 8, 0.8], [158, 8, 0.48], [172, 9, 0.72], [240, 8, 0.6], [256, 10, 0.84]];   // พยางค์ [เฟรม, ความกว้าง, อ้าปาก] (เกิน .6 = เน้นคำ อ้ากลม)
const MEOW = {
  id: 'meow', name: 'ช่างคุย', dur: 380,
  voices: [[58, 'mew'], [124, 'trill'], [236, 'mew']],
  fx: [[276, (emit, at) => emit.blush(at.head)]],
  shape(t) {
    const loaf = track(t, [[0, 0], [46, 1], [322, 1], [370, 0]]);
    let say = 0;
    for (const [f, w, a] of WORDS) say = Math.max(say, a * pulse(t, f, w));
    const side = track(t, [[52, 0], [72, -1], [108, -1], [130, 1], [178, 1], [196, 0]]), sideH = track(t - 5, [[52, 0], [72, -1], [108, -1], [130, 1], [178, 1], [196, 0]]);
    const ask = track(t, [[186, 0], [208, 1, B], [230, 1], [246, 0]]), end = track(t, [[266, 0], [288, 1, B], [312, 1], [332, 0]]);
    return {
      armStill: 1, loaf, loafAwake: 1, mouth: say,
      gaze: side * 0.42, pupilX: side * 0.12, headTurn: -sideH * 0.26,
      tilt: sideH * 0.05 + 0.16 * ask - 0.12 * end + 0.05 * S(t * 0.2) * env(t, 54, 70, 172, 188) - 0.06 * say,
      ear: -0.12 * loaf - 0.4 * say + twitch(t, 200, 0.34), shut: slowBlink(t, 274, 318), blush: 0.7 * env(t, 270, 292, 316, 340),
      wag: 0.55 * S(t * 0.09) * loaf + flick(t, 206, 0.6),
    };
  },
};

/** 3. แต่งตัว — นั่งเก็บขาเรียบร้อย ยกอุ้งเท้ามาเลีย (ท่าเลียของโมจิ) แล้วเงยหน้ายิ้มตาหวาน (รักสะอาด ดูสง่า · ผู้ใช้ 22 ธ.ค. "ไม่เห็นเอามือน้องมาเลีย") */
const GROOM = {
  id: 'groom2', name: 'เลียขน', dur: 374, poseT: true, hold: 315, ease: 6,   // hold/ease = ช่วงเวลาของลิ้น (mojiLickFlick): แลบทันทีที่อุ้งเท้าถึงปาก เก็บก่อนวางอุ้งเท้า
  voices: [[56, 'purr'], [336, 'mew']],
  fx: [],
  shape(t) {
    // เข้าท่าเลียเลย: ย่อนั่งพร้อมยกอุ้งเท้าจังหวะเดียว ไม่นั่งรอก่อน (ผู้ใช้ 22 ธ.ค.)
    // จบท่า (ผู้ใช้ 22 ธ.ค. "ให้ดูสมูทกว่านี้"): เก็บลิ้น → อุ้งเท้าคลี่ลงแตะพื้น (pawDown) หัวค่อย ๆ เงยตาม (headUp) ตายังหลับ
    //   → อุ้งเท้าถึงพื้นแล้วลืมตาครั้งเดียวพร้อมลุกเลย ไม่นั่งรอ (ผู้ใช้ 22 ธ.ค. "จังหวะลุกยืนให้เร็วได้เลย"): ท่านั่งกลืนเป็นท่ายืนแขนลู่ลง (sitMelt) แล้วยืดตัวกางแขน
    //   แขนลู่แค่ .3 — มากกว่านั้นมุมไหล่โผล่เป็นหนามแหลม
    const down = clamp((t - 288) / 40, 0, 1), pawDown = E.io(down), headUp = E.io(clamp((t - 293) / 35, 0, 1));
    const paw = t < 26 ? track(t, [[0, 0], [26, 1]]) : 1 - pawDown;
    const sit = track(t, [[0, 0], [26, 1], [316, 1], [322, 0.7], [333, 0.5], [339, 0.5], [354, 0]]);   // ช่วง .7 → .5 = ยืดตัวเตรียมลุก (ชุดที่วาดท่านั่งด้วยโค้ด)
    const sitMelt = t > 341 ? 0 : clamp((t - 333) / 7, 0, 1), rest = 1 - E.io(clamp((t - 338) / 17, 0, 1)), arms = t > 333 ? -0.3 * rest : 0;
    const up = env(t, 314, 332, 336, 356);
    return {
      armStill: 1, sit, sitSlim: 1, paw, lick: paw, pawDown: t < 330 ? pawDown : 0, headUp: t < 330 ? headUp : 0, sitCalm: t < 342 ? E.io(clamp((t - 320) / 13, 0, 1)) : 0, sitMelt, noBlink: t > 320 && t < 366 ? 1 : 0, armSwingL: arms, armSwingR: -arms,
      tilt: 0.16 * (t < 60 ? paw : 1 - headUp) - 0.1 * up, gazeY: -0.16 * up,
      shut: t < 60 ? (paw > 0.5 ? 1 : 0) : 1 - E.io(clamp((t - 325) / 11, 0, 1)), ear: -0.08 + twitch(t, 174, 0.36) - 0.16 * up, wag: 0.45 * S(t * 0.055) + flick(t, 228, 0.6) + 0.8 * E.io(clamp((t - 318) / 15, 0, 1)) * rest,   // ตอนลุก: หางท่ายืนเริ่มจากพื้นแบบหางท่านั่ง แล้วค่อยยกขึ้น
    };
  },
};

/** 4. ส่งหัวใจ — ท่าเดียวกับน้องส้ม (ผู้ใช้ 22 ธ.ค. แทนท่าหมุนตัว "ซ้ำได้ไม่เป็นไร") · giveW ให้ตัววาดผสมเข้า-ออกกับท่ายืน (giveMix ใน cat2.js) */
const GIVE = (() => { const m = HOME_MOVES.find((q) => q.id === 'heart'); return { ...m, name: 'ส่งหัวใจ', shape: (t) => ({ ...m.shape(t), armStill: 1, giveW: 1 }) }; })();

/** (เก็บไว้ ไม่ใช้แล้ว) ส่ายก้นเตรียมกระโจน (ขี้เล่น) — ตาโตจ้อง ย่อตัว ส่ายดุ๊กดิ๊กแรงขึ้นทีละนิด หยุดนิ่งแวบเดียว แล้วกระโดดดึ๋งหนึ่งที ลงมายิ้มภูมิใจ
 *  แขนนิ่งสองข้าง · ส่ายที่สะโพกอย่างเดียว (hipSway) เท้าติดพื้น หน้านิ่งจ้องเป้าแบบแมวจริง */
const POUNCE = {
  id: 'pounce', name: 'ส่ายก้นเตรียมกระโจน', dur: 226,
  voices: [[112, 'chirp'], [154, 'trill']],
  fx: [[152, (emit, at) => emit.sparks(at.head, 5)]],
  shape(t) {
    const low = track(t, [[8, 0], [36, 1.3], [98, 1.3], [105, 1.5], [116, 0]]);
    const w = (d) => S((t - 38 - d) * 0.36) * env(t - d, 40, 72, 88, 98);
    const u = clamp((t - 111) / 27, 0, 1), air = 4 * u * (1 - u), up = pulse(t, 115, 8), land = pulse(t, 141, 8);
    const near = track(t, [[111, 0], [138, 1], [158, 1], [206, 0]]), proud = track(t, [[146, 0], [166, 1, B], [194, 1], [218, 0]]), hunt = env(t, 6, 24, 104, 116);
    return {
      armStill: 1, crouchSoft: 1, noBlink: t > 8 ? 1 : 0,
      crouch: low + 0.55 * land, lift: 6 * air, hipSway: 12 * w(0),
      sy: 0.04 * up - 0.04 * land + 0.035 * near, sx: -0.022 * up + 0.028 * land + 0.035 * near,
      tilt: 0.055 * w(2) + 0.13 * proud, gazeY: -0.12 * hunt, ear: -0.24 * hunt + 0.1 * w(5) + 0.3 * air - 0.12 * proud,
      mood: t > 148 && t < 198 ? 'happy' : '', shut: blink(t, 148, 3) || blink(t, 199, 4) ? 1 : 0,
      wag: 0.55 * S(t * 0.2) * env(t, 20, 44, 96, 106) + 0.7 * air + 0.75 * S((t - 150) * 0.15) * env(t, 146, 162, 196, 218),
    };
  },
};

/** หมุนผ่านด้านหลังโดยไม่ค้างช่วงตัวบางเป็นเส้น: ครึ่งหลังเริ่มที่ 135° แทน 90° (ตัววาดบีบภาพด้านหลังตามมุม) */
const turnThru = (a) => { const b = -a; return b > Math.PI / 2 && b < Math.PI * 1.5 ? -(Math.PI + (b - Math.PI) * 0.5) : a; };
/** (เก็บไว้ ไม่ใช้แล้ว · ผู้ใช้ 22 ธ.ค. ไม่เอาท่าหมุนตัว) หมุนตัวอวดโฉม — หมุนหนึ่งรอบปลายเท้าลอยนิด ๆ แขนนิ่ง ลงแล้วเอียงหัวขยิบตา */
const TWIRL = {
  id: 'twirl', name: 'หมุนตัว', dur: 210, spin: [10, 76],   // spin = ช่วงที่ตัวหมุนอยู่: ถูกแตะซ้ำตอนนี้ = หมุนให้ครบรอบก่อนค่อยเปลี่ยนท่า (game.js stepReact)
  voices: [[24, 'chirp'], [84, 'trill']],
  fx: [[82, (emit, at) => emit.sparks(at.head, 6)]],
  shape(t) {
    const spin = track(t, [[0, 0], [20, 0.18], [76, -Math.PI * 2, (u) => u * u * (3 - 2 * u)]]);
    const pose = track(t, [[78, 0], [96, 1, B], [168, 1], [194, 0]]), land = pulse(t, 80, 8);
    return {
      armStill: 1, armFar: 1, turn: t < 76 ? turnThru(spin) : 0,
      lift: 4.2 * S(clamp((t - 26) / 48, 0, 1) * Math.PI), sy: -0.02 * pulse(t, 18, 14) - 0.025 * land,
      tilt: 0.17 * pose, winkCute: t > 92 && t < 164 ? 1 : 0, shut: blink(t, 91, 4) || blink(t, 166, 5) ? 1 : 0,
      ear: -0.25 * pose, wag: 0.9 * S(t * 0.16) * env(t, 20, 40, 170, 200) + ring(t, 78, 0.8, 0.24, 0.05),
    };
  },
};

/** 5. ได้ยินเสียง (ตื่นตัว ฉลาด) — หูกระดิกก่อน ตาเหลือบ หัวตาม หยุดนิ่งฟัง แล้วผ่อนคลาย */
const LISTEN = {
  id: 'listen', name: 'เงี่ยหูฟัง', dur: 270,
  voices: [[176, 'chirp']],
  fx: [],
  shape(t) {
    const G = [[14, 0], [22, -1, E.out], [92, -1], [104, 1, E.out], [168, 1], [184, 0]];
    const eye = track(t, G), head = track(t - 9, G), still = env(t, 20, 30, 164, 176);
    return {
      armStill: 1, gaze: eye * 0.65, pupilX: eye * 0.24, gazeY: -0.25 * still, headTurn: -head * 0.44, tilt: head * 0.1 + 0.1 * env(t, 126, 142, 164, 178),
      ear: twitch(t, 4, 0.5) + twitch(t, 88, 0.45) + twitch(t, 140, 0.3) - 0.34 * still,
      noBlink: still > 0.5 ? 1 : 0,
      shut: slowBlink(t, 196, 226), wag: 0.12 * S(t * 0.05) + flick(t, 60, 0.75) + flick(t, 150, 0.9),
    };
  },
};

/** 6. คลอเคลีย (ขี้อ้อน) — นั่งเก็บแขนไว้ข้างหน้า โยกตัวซ้ายขวาอ้อน ๆ หัวซบตามหลัง ตาปิดเคลิ้ม แก้มแดง (ผู้ใช้ 22 ธ.ค. — ภาพท่านั่งโยกเยกของโมจิ) */
const RUB = {
  id: 'rub', name: 'คลอเคลีย', dur: 400,
  voices: [[56, 'purr'], [186, 'purr'], [318, 'mew']],
  fx: [[92, (emit, at) => emit.blush(at.head)], [214, (emit, at) => emit.blush(at.head)]],
  shape(t) {
    const sit = track(t, [[0, 0], [40, 1], [352, 1], [396, 0]]), amp = env(t, 46, 84, 268, 306);
    const w = (d) => S((t - 46 - d) * 0.078) * amp;   // ตัวนำ หัวซบตาม หูตามหลังสุด
    const bob = w(0) ** 2, tail = (d) => (0.5 - 0.5 * Math.cos((t - 46) * 0.052 - d)) * amp;
    const ask = track(t, [[300, 0], [320, 1, B], [338, 1], [354, 0]]);   // จบแล้วลืมตาเอียงหัวอ้อน
    return {
      armStill: 1, sit, symArms: 1, lean: w(0) * 0.095, sy: -0.025 * bob, sx: 0.015 * bob,
      tilt: w(9) * 0.34 + 0.3 * ask, headTurn: -w(12) * 0.26, gaze: w(9) * 0.3,
      shut: env(t, 60, 70, 286, 298) > 0.5 ? 1 : 0, blush: 0.9 * env(t, 66, 100, 300, 350), mouth: 0.42 * pulse(t, 322, 9),
      ear: w(18) * 0.2 - 0.12 * ask + twitch(t, 300, 0.3), tailLow: tail(0), tailLow2: tail(0.3), tailDrag: S((t - 46) * 0.052) * amp, wag: -w(9) * 0.4,
      ...swayWig((t - 46) * 0.078, amp * 0.8),   // สะโพกส่าย เท้ากระดิกแบบท่าโยกเยก (ผู้ใช้ 27 ธ.ค.)
    };
  },
};

/** 7. หาว — เงยหน้าหาวกว้าง หูลู่ แล้วสะบัดหัวให้สดชื่น (แขนวางนิ่ง) */
const STRETCH = {
  id: 'stretch', name: 'หาวสะบัดหัว', dur: 230,
  voices: [[36, 'yawn'], [176, 'chirp']],
  fx: [],
  shape(t) {
    const up = track(t, [[14, 0], [52, 1, E.io], [98, 1], [122, 0]]), shk = env(t, 130, 138, 158, 174) * S((t - 130) * 0.5), shkH = env(t, 133, 141, 161, 177) * S((t - 133) * 0.5);
    return {
      armStill: 1, standFit: env(t, 16, 28, 192, 208), tilt: -0.1 * up + shk * 0.12, headTurn: 0.1 * up - shkH * 0.2,   // standFit = ช่วงที่ใช้ชุดท่าหาวที่จัดไว้ (ใส่ชุดเท่านั้น)
      mouth: env(t, 28, 50, 84, 104), shut: env(t, 16, 26, 112, 122) > 0.5 || env(t, 128, 134, 160, 168) > 0.5 ? 1 : 0,
      ear: 0.32 * up + 0.4 * Math.abs(shk) - 0.2 * env(t, 172, 184, 204, 224), wag: -0.6 * up + ring(t, 112, 0.9, 0.22, 0.045),
    };
  },
};

/**
 * 8. หัวเราะคิกคัก — นั่งลงแล้วขำสองระลอก ตายิ้ม เอียงซ้ายเอียงขวาเขินแก้มแดง (ผู้ใช้ 22 ธ.ค. "เปลี่ยนเป็นน้องมานั่ง … ตอนขำอยากให้ตัวสั่นนิดหน่อย")
 * ha = แรงขำ (แรงตอนเริ่มระลอกแล้วค่อยแผ่ว) · ตัวกระเพื่อม "คิก ๆ" ~6 ครั้ง/วินาที หัวกับหูสั่นตามหลังตัวนิดเดียว
 */
const GIGGLE = {
  id: 'giggle', name: 'หัวเราะคิกคัก', dur: 262,
  voices: [[40, 'chirp'], [112, 'chirp']],
  fx: [[72, (emit, at) => emit.blush(at.head)]],
  shape(t) {
    const sit = track(t, [[0, 0], [26, 1], [222, 1], [258, 0]]);
    const shy = track(t, [[24, 0], [44, 1, B], [98, 1], [120, -1, B], [178, -1], [206, 0]]), ha = env(t, 36, 44, 60, 94) + env(t, 108, 116, 140, 180);
    const hic = Math.abs(S((t - 36) * 0.32)) * ha, shake = (d) => S((t - 36 - d) * 0.64) * ha;
    return {
      armStill: 1, sit, sy: -0.024 * hic, sx: 0.012 * hic, lean: 0.013 * shake(0), dx: 0.32 * shake(1),
      tilt: 0.14 * shy + 0.03 * shake(2.5), headTurn: -0.16 * shy,
      mood: t > 34 && t < 184 ? 'happy' : '', shut: blink(t, 34, 3) || blink(t, 184, 4) ? 1 : slowBlink(t, 190, 218), blush: env(t, 38, 64, 192, 232),
      ear: -0.12 * Math.abs(shy) + 0.14 * shake(4), wag: 0.6 * S(t * 0.13) * env(t, 30, 52, 190, 220),
    };
  },
};

/** 9. งีบ — ง่วง หัวสัปหงกแล้วสะดุ้ง ฝืนไม่ไหว ขดตัวหลับ หูกระดิกในฝัน ตื่นมาสะบัดหัว */
const NAP = {
  id: 'nap', name: 'แอบงีบ', dur: 520,
  voices: [[212, 'snooze'], [318, 'snooze'], [470, 'mew']],
  fx: [[214, (emit, at) => emit.z(at.head)], [268, (emit, at) => emit.z(at.head)], [322, (emit, at) => emit.z(at.head)]],
  shape(t) {
    const nod = track(t, [[44, 0], [86, 1, E.in], [94, -0.25, E.out], [106, 0], [122, 0], [160, 0.8, E.in], [176, 0]]);
    const loaf = track(t, [[150, 0], [198, 1], [410, 1], [456, 0]]), shk = env(t, 462, 470, 484, 498) * S((t - 462) * 0.5);
    const breath = S(t * 0.05) * loaf;
    const drowsy = t > 20 && t < 150 && !(t > 90 && t < 112);
    return {
      armStill: 1, loaf, tilt: nod * 0.13 + shk * 0.1, gaze: 0, gazeY: 0.7 * Math.max(0, nod), sy: 0.018 * breath, sx: -0.01 * breath,
      shut: blink(t, 20, 6) || (t > 64 && t < 91) || t > 128 && t < 436 || blink(t, 113, 4) || env(t, 460, 466, 488, 496) > 0.5 ? 1 : 0, mood: drowsy ? 'sleepy' : '',
      ear: 0.22 * env(t, 20, 60, 140, 200) - 0.45 * pulse(t, 96, 8) + twitch(t, 292, 0.34) + 0.3 * Math.abs(shk), wag: 0.3 * S(t * 0.04) + flick(t, 360, 0.5),
    };
  },
};

/** 10. งอนนิด ๆ (โดนจิ้มแล้วงอน) — หูกาง หางฟาด เบือนหน้า แอบเหล่ แล้วก็หายงอนเอง */
const POUT = {
  id: 'pout', name: 'งอนนิด ๆ', dur: 330,
  voices: [[24, 'flop'], [246, 'mew']],
  fx: [[262, (emit, at) => emit.blush(at.head)]],
  shape(t) {
    const m = track(t, [[8, 0], [30, 1, B], [222, 1], [246, 0]]), away = track(t, [[34, 0], [58, 1, E.out], [214, 1], [240, 0]]);
    const peek = env(t, 124, 134, 160, 168) + env(t, 184, 192, 214, 222), ok = track(t, [[242, 0], [262, 1, B], [298, 1], [324, 0]]);
    return {
      armStill: 1, ear: -0.85 * m - 0.2 * ok, headTurn: away * 0.58 * (1 - 0.35 * peek), tilt: -0.07 * away + 0.15 * ok, gaze: -0.4 * away + 1.1 * peek, pupilX: -0.12 * away + 0.42 * peek,
      mood: t > 20 && t < 230 ? 'sulky' : t > 250 && t < 300 ? 'happy' : '', shut: blink(t, 20, 4) || blink(t, 230, 5) || blink(t, 250, 3) || blink(t, 301, 5) ? 1 : 0,
      wag: 1.0 * m * S(t * 0.19) * (0.5 + 0.5 * S(t * 0.055)) + 0.7 * S(t * 0.18) * ok,
    };
  },
};

/** ไม่มีใครแตะ: เล่นเองเรียงวนตามลำดับนี้ — สลับซนกับนุ่มนวล · งีบอยู่ท้าย (ต้องว่างนานจริงถึงเห็น) */
export const MANEE_IDLES = [BUTTERFLY, LISTEN, GROOM, NAP];
/** ถูกแตะตัว: สุ่มทีละท่าจากกองนี้ (ผู้ใช้ 22 ธ.ค. กำหนด 7 ท่า) — ลอยตัว = ท่าเดียวกับน้องส้ม */
export const MANEE_TAPS = [GIGGLE, RUB, GIVE, MEOW, STRETCH, POUT, { ...HOME_MOVES.find((m) => m.id === 'float'), name: 'ลอยตัว' }];
/** ท่าที่ถอดออกจากกองแล้ว */
export const MANEE_ARCHIVED = [TWIRL, POUNCE];
let tapBag = [];
/** สุ่มท่าแตะแบบหยิบจากถุง: แตะครบ 7 ครั้งได้เห็นครบทุกท่า แล้วสับใหม่ · ไม่ซ้ำท่าล่าสุดแม้ตอนขึ้นถุงใหม่ */
export function pickManeeTap(lastId) {
  if (!tapBag.some((m) => m.id !== lastId)) {
    tapBag = [...MANEE_TAPS];
    for (let i = tapBag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tapBag[i], tapBag[j]] = [tapBag[j], tapBag[i]]; }
  }
  return tapBag.splice(tapBag.findIndex((m) => m.id !== lastId), 1)[0];
}
/** ยืนเฉยก่อนทำท่าถัดไป (เฟรม) — สั้นกว่าน้องส้ม (180) เพราะน้องพลังเยอะ และท่ายืนก็มองนั่นมองนี่อยู่แล้ว */
export const MANEE_GAP = 130;
/** น้ำหนักเข้า-ออกท่า (ผสมกับท่ายืน/ท่าแอ็คของสกิน S) */
export const maneeWeight = (act, t) => env(t, 0, 16, act.dur - 20, act.dur);

// ═════ ของประกอบ ═════
// วาดด้วยแสงเงา ไม่มีเส้นขอบ · u = พิกเซลต่อหนึ่งหน่วยตัว · (x, feet) = จุดเท้าของน้อง

/** ผีเสื้อปีกชมพู-ม่วงใส กระพือรอบแกนลำตัว · เกาะอยู่ = หุบปีกช้า ๆ */
function butterfly(c, p) {
  const open = p.sit > 0.5 ? 0.62 + 0.3 * S(p.flap) : 0.24 + 0.76 * Math.abs(Math.cos(p.flap));
  c.rotate(p.rot || 0);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s * open, 1);
    const wing = (pts, stops, gx, gy, r) => {
      const g = c.createRadialGradient(gx * 0.35, gy * 0.35, 0, gx, gy, r);
      for (const [o, col] of stops) g.addColorStop(o, col);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0.2, 0.2);
      for (const q of pts) c.bezierCurveTo(...q);
      c.fill();
    };
    wing([[1.2, -4.6, 5.2, -6.4, 6.4, -4.2], [7.2, -2.2, 4.6, 0.6, 0.2, 0.7]], [[0, '#FFF6FB'], [0.5, '#FFB6D6'], [1, '#D58BEA']], 3.4, -2.6, 5.4);
    wing([[2.8, 0.4, 5, 1.6, 4.5, 3.6], [3.9, 5.6, 1.2, 4.2, 0.1, 1.2]], [[0, '#FFF9EE'], [0.5, '#FFC7DC'], [1, '#B79BF2']], 2.4, 2.3, 3.8);
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath(); c.ellipse(4.7, -3.7, 0.75, 0.5, -0.5, 0, 7); c.ellipse(3.3, 3.1, 0.55, 0.42, 0.5, 0, 7); c.fill();
    c.restore();
  }
  const b = c.createLinearGradient(-0.6, 0, 0.6, 0);
  b.addColorStop(0, '#8A5AA8'); b.addColorStop(1, '#5C3A78');
  c.fillStyle = b;
  c.beginPath(); c.ellipse(0, 0.2, 0.62, 2.5, 0, 0, 7); c.fill();
  c.strokeStyle = '#6B4688'; c.lineWidth = 0.28; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.1, -2); c.quadraticCurveTo(-0.7, -3.6, -1.7, -4); c.moveTo(0.1, -2); c.quadraticCurveTo(0.7, -3.6, 1.7, -4); c.stroke();
}

/** ท่าที่ค้างอยู่ตอนถูกแตะ/ได้หัวใจ (ท่าตั้งต้นของการผสม): ถ้ากำลังลุกจากท่าเลีย เลือกฝั่งที่ใกล้กว่าไปเลย ไม่ให้ค่าถอยกลับไปนั่งตอนผสมเข้าท่าใหม่ */
export function cutManee(from) {
  if (from?.sitMelt > 0) { if (from.sitMelt > 0.4) from.sit = Math.min(from.sit, 0.499); else from.armSwingL = from.armSwingR = 0; from.sitMelt = 0; }
  return from;
}

/** วาดของประกอบของท่า ณ เฟรม t · alpha = จางออกตอนท่าถูกขัด (โดนแตะ) */
export function drawManeeProp(ctx, act, t, x, feet, u, alpha = 1) {
  const p = act?.prop?.(t);
  if (!p || p.a * alpha <= 0.003) return;
  ctx.save();
  ctx.globalAlpha *= p.a * alpha;
  ctx.translate(x + p.x * u, feet - p.y * u);
  ctx.scale(u, u);
  butterfly(ctx, p);
  ctx.restore();
}
