/**
 * โหลแก้วใส่ปลา ลอยตามหลังน้อง — ภาพผู้ใช้ fantasy-fishbowls-v01.svg (29 ธ.ค. 2026) มี 4 แบบ
 * 'star' = แบบตั้งต้น · อีก 3 แบบไว้ให้ผู้เล่นเปลี่ยน หน้าตาอย่างเดียว ไม่มีผลกับการเล่น
 * พิกัดในโหล: (0,0) = กลางลูกแก้ว รัศมีราว 36
 */
import text from './fish-art/fantasy-fishbowls-v01.svg?raw';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const TAU = Math.PI * 2, K = 0.158;
export const FISH_R = 7.2;      // ขนาดปลาในโหล
/** ที่ประจำของปลาในโหล เรียงจากก้นขึ้นบน — ยิ่งเก็บมากยิ่งอัดเต็ม */
export const SLOTS = [[20.5, [-9, 9]], [11.5, [-16, 1, 17]], [2.5, [-18, -1, 16]], [-6.5, [-15, 3, 18]], [-14, [-10, 9]], [16, [-1]]].flatMap(([y, xs]) => xs.map((x) => [x, y]));

// at = กลางลูกแก้วในไฟล์ · mouth = กลางปากโหลในไฟล์ · bottom = ของแต่งยื่นลงต่ำสุดเท่าไหร่ (หน่วยในโหล) · parts = [ชื่อ, ชิ้นในไฟล์, กรอบ]
const GLASS = ['glass-tint', 'glass-rim-details'];
const DEF = {
  star: { name: 'ดาวห้อย', at: [311, 351], mouth: [316, 134], bottom: 34, parts: { glass: [GLASS, [78, 170, 468, 402]], rim: [['neck', 'collar', 'collar-details', 'neck-details', 'ring', 'ring-details'], [145, 87, 342, 148]], charm: [['pendant', 'pendant-details'], [270, 205, 100, 96]] } },
  cat: { name: 'แมวมีปีก', id: 'winged-cat', at: [909, 345], mouth: [914, 160], bottom: 40, parts: { wingL: [['wing-left', 'wing-left-details'], [590, 228, 124, 188]], wingR: [['wing-right', 'wing-right-details'], [1106, 228, 126, 188]], glass: [GLASS, [680, 176, 458, 378]], rim: [['ears', 'neck', 'neck-details'], [726, 55, 376, 165]], bow: [['bow', 'bow-details'], [745, 475, 326, 122]], paw: [['paw', 'paw-details'], [838, 477, 134, 126]] } },
  moon: { name: 'พระจันทร์', at: [326, 918], mouth: [330, 741], bottom: 40, parts: { glass: [GLASS, [102, 752, 450, 376]], rim: [['neck', 'neck-details'], [160, 697, 342, 98]], moon: [['crescent', 'crescent-details'], [18, 632, 540, 548]], star: [['star', 'star-details'], [218, 590, 124, 114]] } },
  rainbow: { name: 'เมฆสายรุ้ง', at: [935, 918], mouth: [935, 735], bottom: 45, parts: { tail: [['rainbow', 'rainbow-details'], [566, 878, 200, 178]], glass: [GLASS, [710, 752, 452, 382]], rim: [['neck', 'neck-details'], [762, 688, 346, 102]], cloud: [['clouds', 'clouds-details'], [656, 984, 566, 228]] } },
};
export const JAR_SKINS = Object.entries(DEF).map(([id, d]) => ({ id, name: d.name }));
const def = (skin) => DEF[skin] || DEF.star;
/** ของแต่งยื่นลงต่ำสุดเท่าไหร่ · ปากโหลสูงเท่าไหร่ (หน่วยในโหล) */
export const jarBottom = (skin) => def(skin).bottom;
export const jarMouth = (skin) => (def(skin).mouth[1] - def(skin).at[1]) * K;
/** จำกัดพื้นที่วาดเหลือเหนือขอบปากโหลด้านหน้า — ปลาที่กำลังหล่นลงไปจะหายหลังขอบพอดี (พิกัดในโหล) */
export function clipMouth(c, skin) { const { at, mouth } = def(skin), x = (mouth[0] - at[0]) * K, y = jarMouth(skin); c.beginPath(); c.moveTo(-90, -200); c.lineTo(90, -200); c.lineTo(90, y); c.lineTo(x + 20.5, y); c.ellipse(x, y, 20.5, 2.6, 0, 0, Math.PI); c.lineTo(-90, y); c.closePath(); c.clip(); }
const ART = {};

export async function loadJars() {
  await Promise.all(Object.entries(DEF).map(async ([key, d]) => {
    const pre = `bowl-${d.id || key}`, svg = openSvg(text, pre), art = {};
    art.inner = new Path2D(svg.querySelector(`#${pre}-outer-line`).getAttribute('d').split(/(?<=Z)\s*/)[1]);       // ขอบแก้วด้านใน = ขอบเขตน้ำ
    await Promise.all(Object.entries(d.parts).map(async ([n, [ids, box]]) => { art[n] = await bakePart(svg, { show: ids.map((q) => `${pre}-${q}`), box, k: 0.6 }); }));
    ART[key] = art;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}

function glint(c, x, y, s, a) {
  if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = '#FFFBE0'; c.beginPath();
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, m = i % 2 ? s * 0.26 : s; c.lineTo(Math.cos(q) * m, Math.sin(q) * m); } c.closePath(); c.fill(); c.restore();
}
/** ของแต่งหลังโหล */
const BEHIND = {
  cat(c, a, t, sw, go) { const f = Math.sin(t * (0.12 + go * 0.16)) * (0.16 + go * 0.2); pivot(c, a.wingL, 704, 344, { rot: f + 0.03 }); pivot(c, a.wingR, 1116, 344, { rot: -f - 0.03 }); },
  rainbow(c, a, t, sw, go) { const f = Math.sin(t * 0.11); pivot(c, a.tail, 742, 966, { rot: f * 0.07 - sw * 0.25, sx: 1 + Math.sin(t * 0.11 + 1.2) * 0.05 + go * 0.08, sy: 1 + f * 0.03 }); },
};
/** ของแต่งหน้าโหล */
const FRONT = {
  star(c, a, t, sw) { pivot(c, a.charm, 319, 214, { rot: sw * 1.5 + Math.sin(t * 0.06) * 0.07 }); glint(c, 350, 238, 15, Math.sin(t * 0.05) * 3 - 2); },
  cat(c, a, t, sw) { const f = Math.sin(t * 0.09); pivot(c, a.bow, 905, 541, { rot: sw * 0.22, sy: 1 + f * 0.035, sx: 1 - f * 0.018 }); pivot(c, a.paw, 905, 541, { rot: sw * 0.5 + f * 0.05, sx: 1 + f * 0.02, sy: 1 + f * 0.02 }); },
  moon(c, a, t, sw) {
    const f = Math.sin(t * 0.05); pivot(c, a.moon, 326, 925, { rot: sw * 0.12 + f * 0.018 });
    pivot(c, a.star, 279, 648, { rot: Math.sin(t * 0.07) * 0.17 + sw * 0.5, sx: 1 + f * 0.05, sy: 1 + f * 0.05 }); glint(c, 322, 606, 19, Math.sin(t * 0.06) * 3 - 2); glint(c, 62, 800, 15, Math.sin(t * 0.06 + 2.4) * 3 - 2); glint(c, 470, 1090, 14, Math.sin(t * 0.06 + 4.2) * 3 - 2);
  },
  rainbow(c, a, t, sw) { const f = Math.sin(t * 0.055); pivot(c, a.cloud, 938, 1130, { dy: f * 4, rot: sw * 0.12, sx: 1 + f * 0.012, sy: 1 - f * 0.02 }); },
};

/**
 * fill 0..1 = น้ำกับปลาเต็มแค่ไหน · slosh = เอียงของผิวน้ำ · wave = แรงกระเพื่อม · fish(c) = วาดปลาในโหล
 * swing = ของห้อยแกว่ง (เรเดียน) · go 0..1 = กำลังพุ่ง/ตกใจ (ปีกกระพือแรงขึ้น)
 */
export function drawFishJar(ctx, x, y, s, { skin = 'star', rot = 0, sx = 1, sy = 1, fill = 0, slosh = 0, wave = 0, t = 0, swing = 0, go = 0, fish } = {}) {
  const c = ctx, key = DEF[skin] ? skin : 'star', a = ART[key], [ax, ay] = DEF[key].at; if (!a) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx, s * sy);
  const file = (fn) => { c.save(); c.scale(K, K); c.translate(-ax, -ay); fn(); c.restore(); };
  file(() => BEHIND[key]?.(c, a, t, swing, go));
  // เนื้อแก้ว + น้ำ + ปลา (อยู่ในขอบแก้วด้านใน)
  c.save(); c.scale(K, K); c.translate(-ax, -ay); c.clip(a.inner); c.translate(ax, ay); c.scale(1 / K, 1 / K);
  c.fillStyle = 'rgba(240,250,255,.34)'; c.fillRect(-46, -46, 92, 92);
  const lv = 27 - 43 * (0.34 + fill * 0.66), bow = 4.2 * Math.sqrt(Math.max(0.1, 1 - (lv / 34) ** 2));
  const surf = (side) => { c.beginPath(); c.moveTo(-46, 46); for (let i = 0; i <= 14; i++) { const u = -42 + i * 6; c.lineTo(u, lv + u * slosh + side * bow * Math.sqrt(Math.max(0, 1 - (u / 35) ** 2)) + Math.sin(u * 0.16 + t * 0.22 + side) * (0.7 + wave)); } c.lineTo(46, 46); c.closePath(); };
  const g = c.createLinearGradient(0, lv, 0, 32); g.addColorStop(0, 'rgba(150,228,255,.74)'); g.addColorStop(1, 'rgba(86,182,240,.8)');
  surf(-1); c.fillStyle = 'rgba(214,247,255,.86)'; c.fill();          // ผิวน้ำด้านบน เห็นเป็นวงรีรับกับปากโหล
  surf(1); c.fillStyle = g; c.fill();
  fish?.(c);
  surf(1); c.fillStyle = 'rgba(150,225,255,.13)'; c.fill();
  c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const k = (t * 0.011 + i * 0.27) % 1, by = 28 - k * (26 - lv); c.beginPath(); c.arc(-14 + i * 10 + Math.sin(t * 0.08 + i) * 2, by, 1 + (i % 2) * 0.7, 0, TAU); c.fill(); }
  c.restore();
  file(() => { put(c, a.glass); put(c, a.rim); FRONT[key]?.(c, a, t, swing, go); });
  c.restore();
}
