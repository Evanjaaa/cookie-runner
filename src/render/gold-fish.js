/**
 * ปลาของโหลเก็บปลา — ภาพผู้ใช้ orange-goldfish-v01.svg (ปลาทอง = ตัวตั้งต้น) + goldfish-patterns-12-v01.svg (12 ลาย · 29 ธ.ค. 2026)
 * มีร่างเดียว: เก็บแล้ว = ปลาตัวเดิมมีออร่าเรืองรอบตัว (got 0..1) · ลายเป็นของแต่ง ไม่มีผลกับการเล่น
 * เตรียมภาพเฉพาะลายที่ใช้ (loadFishSkin) — 'mix' = คละทุกลาย เลือกตัวไหนด้วยเลข v
 */
import goldText from './fish-art/orange-goldfish-v01.svg?raw';
import patternText from './fish-art/goldfish-patterns-12-v01.svg?raw';
import { bakePart, openSvg, put } from './svg-parts.js';

const TAU = Math.PI * 2, N = 12, WIDE = 141;          // WIDE = ตัวปลายาวกี่พิกเซลในภาพที่เตรียมไว้
const about = (x, y, t) => `translate(${x} ${y}) ${t} translate(${-x} ${-y})`;

// กลุ่มในไฟล์ · at = มุมของปลาตัวนั้นในไฟล์ · box / mid / long = กรอบ กลางตัว ความยาว · หาง ครีบข้าง ครีบบน ครีบล่าง = [ชิ้น, จุดหมุน x, y]
const GOLD = { text: goldText, id: 'orange-goldfish', at: [0, 0], box: [100, -10, 1290, 1030], mid: [752, 508], long: 1177, tail: [['tail'], 570, 536], side: [['side-fin'], 972, 604], top: [['dorsal-fin'], 860, 235], low: [['lower-fin'], 810, 830] };
const pattern = (id, x, y) => { const part = (n) => [`${id}-${n}-outline`, `${id}-${n}`]; return { text: patternText, id, at: [x, y], box: [-22, -20, 340, 286], mid: [147, 122], long: 293, tail: [part('tail'), 102, 128], side: [[`${id}-side-fin`], 212, 152], top: [part('dorsal'), 172, 62], low: [part('ventral'), 156, 206] }; };
// glow = สีออร่า [สีหลัก, สีอ่อน] ตามสีตัวปลา ใช้ทั้งแสงรอบตัวและแสงแตกตอนเก็บได้
const DEF = {
  gold: { name: 'ปลาทอง', glow: ['#FF9C1A', '#FFE08A'], ...GOLD },
  strawberry: { name: 'สตรอว์เบอร์รี', glow: ['#FF5F73', '#FFC4C9'], ...pattern('fish-01-strawberry', 48, 106) }, lemon: { name: 'เลมอน', glow: ['#FFC61C', '#FFF3A6'], ...pattern('fish-02-lemon', 398, 107) },
  blueberry: { name: 'บลูเบอร์รี', glow: ['#7573E6', '#D2CEFF'], ...pattern('fish-03-blueberry', 752, 106) }, watermelon: { name: 'แตงโม', glow: ['#FF7C8E', '#FFD2CC'], ...pattern('fish-04-watermelon', 1109, 108) },
  sprinkles: { name: 'คัพเค้ก', glow: ['#FF86BC', '#FFDCEC'], ...pattern('fish-05-sprinkles', 47, 420) }, chocolate: { name: 'ช็อกโกแลต', glow: ['#BC7040', '#FFD9A6'], ...pattern('fish-06-chocolate', 399, 420) },
  sakura: { name: 'ซากุระ', glow: ['#FF84AC', '#FFD3E2'], ...pattern('fish-07-cherry-blossom', 751, 420) }, sky: { name: 'ท้องฟ้า', glow: ['#6FA6FF', '#D6E7FF'], ...pattern('fish-08-sky', 1106, 420) },
  bee: { name: 'ผึ้งน้อย', glow: ['#FFB912', '#FFEE9E'], ...pattern('fish-09-honeybee', 46, 738) }, pumpkin: { name: 'ฟักทอง', glow: ['#FF8418', '#FFCC86'], ...pattern('fish-10-pumpkin', 396, 737) },
  shell: { name: 'เปลือกหอย', glow: ['#E58FE0', '#F8DCFA'], ...pattern('fish-11-seashell', 750, 742) }, moon: { name: 'พระจันทร์', glow: ['#6A5ED6', '#CDC4FF'], ...pattern('fish-12-moon', 1105, 740) },
};
const KINDS = Object.keys(DEF);
export const FISH_SKINS = [...KINDS.map((id) => ({ id, name: DEF[id].name })), { id: 'mix', name: 'คละทุกลาย' }];
const ART = {}, loading = {};

async function bake(d) {
  const svg = openSvg(d.text, d.id), k = WIDE / d.long, [ax, ay] = d.at, box = [d.box[0] + ax, d.box[1] + ay, d.box[2], d.box[3]], big = [], small = [];
  await Promise.all(Array.from({ length: N }, async (_, i) => {
    const u = i / N * TAU, move = {}, set = ([ids, x, y], t) => { for (const id of ids) move[id] = about(x, y, t); };
    set(d.tail, `rotate(${(Math.sin(u) * 7).toFixed(2)}) scale(${(0.86 + 0.14 * Math.cos(u)).toFixed(3)} 1)`);
    set(d.side, `rotate(${(Math.sin(u + 1.1) * 13).toFixed(2)})`);
    set(d.top, `skewX(${(Math.sin(u + 0.6) * 3).toFixed(2)})`);
    set(d.low, `skewX(${(Math.sin(u + 2) * -4).toFixed(2)})`);
    big[i] = await bakePart(svg, { show: [d.id], box, k, move });
    const cv = document.createElement('canvas'), b = big[i].cv; cv.width = b.width >> 1; cv.height = b.height >> 1;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, cv.width, cv.height); small[i] = { ...big[i], cv };
  }));
  // ออร่า: เงาเรืองของตัวปลาเอง (วาดตัวจริงไว้นอกภาพ เหลือแต่แสง)
  const b = big[0].cv, pad = 40, cv = document.createElement('canvas'); cv.width = b.width + pad * 2; cv.height = b.height + pad * 2;
  const g = cv.getContext('2d'); g.shadowOffsetX = 4000;
  for (const [blur, col, n] of [[34, d.glow[0], 2], [17, d.glow[1], 2], [7, '#FFFDF4', 3]]) { g.shadowBlur = blur; g.shadowColor = col; for (let i = 0; i < n; i++) g.drawImage(b, pad - 4000, pad); }
  const q = pad / k; return { big, small, halo: { cv, x: box[0] - q, y: box[1] - q, w: box[2] + q * 2, h: box[3] + q * 2 }, cx: d.mid[0] + ax, cy: d.mid[1] + ay, long: d.long };
}
const one = (id) => (loading[id] ??= bake(DEF[id]).then((a) => { ART[id] = a; }).catch((e) => { loading[id] = null; throw e; }));
/** เตรียมภาพของลายที่จะใช้ (ปลาทองเตรียมเสมอ ไว้แทนลายที่ยังมาไม่ถึง) */
export async function loadFishSkin(skin = 'gold') { await one('gold'); if (skin === 'mix') for (const id of KINDS) await one(id); else if (DEF[skin]) await one(skin); }

const kindOf = (skin, v) => (skin === 'mix' ? KINDS[((Math.floor(v) % KINDS.length) + KINDS.length) % KINDS.length] : DEF[skin] ? skin : 'gold');
/** ชื่อลายกับสีออร่าของปลาตัวหนึ่ง */
export const fishGlow = (skin, v = 0) => { const id = kindOf(skin, v); return { id, tint: DEF[id].glow }; };
/** (x, y) กลางตัว · r ขนาดเดียวกับของกินในเกม (ตัวยาวราว 3r) · sx = -1 หันซ้าย · t เฟรม · got = ออร่า · body = false วาดแต่ออร่า · skin / v = ลาย */
export function drawGoldFish(c, x, y, r, { t = 0, rot = 0, sx = 1, got = 0, phase = 0, body = true, skin = 'gold', v = 0 } = {}) {
  const a = ART[kindOf(skin, v)] || ART.gold; if (!a) return;
  const k = r * 3.1 / a.long; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k * sx, k); c.translate(-a.cx, -a.cy);
  if (got > 0) { const o = c.globalAlpha; c.globalAlpha = o * got * (0.86 + 0.14 * Math.sin(t * 0.09 + phase)); put(c, a.halo); c.globalAlpha = o; }
  if (body) put(c, (r < 9 ? a.small : a.big)[Math.floor(t * 0.24 + phase * 3 + 1200) % N]); c.restore();
}
