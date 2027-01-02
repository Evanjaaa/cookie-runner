// src/render/throne-art.js
// ─────────────────────────────────────────────────────────────
// ภาพของด่าน 5 "อาณาจักรของราชากล้วย" (ผู้ใช้ 30 ธ.ค. 2026 · ภาพแบบ 4 ช่วง: โคมทอง → โคมม่วงมีหมอก → ชมพูม่วงบัลลังก์ร้าว → ฟ้าสาง)
//
// ทุกชิ้น = ภาพระบายที่อบไว้ใน ./throne/ (ต้นฉบับ tools/weekly-bg/throne.js · อบใหม่ด้วย node tools/bake-weekly-bg.mjs throne)
// มีสองชุดแสง: night = กลางคืน (ช่วง 1–2) · dawn = ฟ้าสางหลังชนะ · ชุด rage (บอสโกรธ ช่วง 3) ย้อมจาก night ตอนโหลด ไม่ต้องโหลดภาพเพิ่ม
// ที่นี่มีแค่ขนาดกรอบ การโหลด และตัวแปะลงจอ · การจัดวางกับของที่ขยับอยู่ใน throne.js
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { groundSrc } from './weekly-ground.js';

const { W } = VIEW;
/** ฟ้ากับเมฆผืนเดียว ต่อซ้ำได้ · y ติดลบ = ส่วนที่ iPad เห็นเหนือขอบบน */
export const SKY = { Q: 1.1, P: 1500, y: -170, h: 440 };
/** เขาไกล หน้าผาสองข้าง ดงไม้หลังกำแพง · หมุด = กลางบัลลังก์ (x) ที่เส้นฐาน (y) */
export const FAR = { Q: 1.4, x: 520, w: 1280, h: 300, low: 8 };
/** กำแพงวัง หอ ซุ้มบัลลังก์ · หมุด = กลางบัลลังก์ที่เส้นฐาน
 *  lamps = โคม [x, y, ขนาด] · wall = แนวบนกำแพงขวา (ลูกสมุนนั่งเชียร์) · seat = บัลลังก์ (รอยร้าวช่วงท้ายวาดสดทับ) */
export const CASTLE = { Q: 2, x: 520, w: 1280, h: 262, low: 10, lamps: [[-250, -138, 1.35], [-88, -104, 1], [88, -104, 1], [-470, -120, 1]], wall: { y: -112, from: 130, to: 760 }, left: { y: -146, from: -212, to: -128 }, seat: { y: -36, w: 96, h: 86 } };
/** ลานหินใต้กำแพง ต่อซ้ำได้ (ใช้ตัววาดลานของด่าน 4 คนละชุดสี) */
export const YARD = { Q: 2, P: 1200, y: 282, h: 42, d: 0.58 };

const pack = (max, list) => { let x = 0, y = 0, tall = 0; const M = {}; for (const [k, w, h, low = 0, more] of list) { if (x + w > max) { x = 0; y += tall; tall = 0; } M[k] = { x, y, w, h, low, ...more }; x += w; tall = Math.max(tall, h); } return M; };
/** ของวางริมทาง · glow = ผลึกเรืองแสง [x, y, รัศมี] เทียบหมุด (กลางฐาน) */
export const PROPS = { Q: 2, list: pack(900, [
  ['mark', 190, 96, 5, { glow: [] }], ['gems', 200, 84, 5, { glow: [[-8, -34, 34], [30, -20, 20]] }], ['hedge', 280, 74, 5, { glow: [] }], ['rocks', 170, 52, 5, { glow: [] }],
  ['gem', 130, 62, 5, { glow: [[2, -24, 24]] }], ['bush', 190, 56, 5, { glow: [] }], ['sprout', 70, 34, 5, { glow: [] }], ['mark2', 150, 74, 5, { glow: [] }],
  ['moon', 150, 130, 10, { glow: [] }],
]) };

// ── ภาพ ──
const SRC = {
  night: { sky: new URL('./throne/night-sky.webp', import.meta.url).href, far: new URL('./throne/night-far.webp', import.meta.url).href, castle: new URL('./throne/night-castle.webp', import.meta.url).href, yard: new URL('./throne/night-yard.webp', import.meta.url).href, props: new URL('./throne/night-props.webp', import.meta.url).href, ...groundSrc('night') },
  dawn: { sky: new URL('./throne/dawn-sky.webp', import.meta.url).href, far: new URL('./throne/dawn-far.webp', import.meta.url).href, castle: new URL('./throne/dawn-castle.webp', import.meta.url).href, yard: new URL('./throne/dawn-yard.webp', import.meta.url).href, props: new URL('./throne/dawn-props.webp', import.meta.url).href, ...groundSrc('dawn') },
  mist: new URL('./valley/mist.webp', import.meta.url).href,      // ทะเลหมอกผืนเดียวกับด่าน 4
};
const pics = {}, sets = {}, made = {};
const load = (id, src) => { const im = pics[id] = new Image(); im.src = src; return im.decode().catch(() => { im.failed = true; }); };
const loadSet = (k) => sets[k] ??= Promise.all(Object.entries(SRC[k]).map(([n, src]) => load(`${k}-${n}`, src)));
/** โหลดชุดกลางคืนก่อน แล้วตามด้วยชุดฟ้าสาง (ใช้ตอนชนะ) — เรียกซ้ำได้ */
export function loadThrone() {
  sets.first ??= Promise.all([loadSet('night'), load('mist', SRC.mist)]); sets.all ??= sets.first.then(() => loadSet('dawn'));
  sets.rage ??= sets.first.then(() => { for (const [i, k] of ['sky', 'far', 'castle'].entries()) setTimeout(() => dye(k), 60 * i + 30); });
  return sets.first;
}
/** ย้อมชุดบอสโกรธ: เปลี่ยนสีเป็นชมพูม่วงแต่คงแสงเงาเดิมทุกจุด (ทองยังเป็นทอง) */
const DYE = {
  sky: { color: [[0, '#4A0C86'], [0.4, '#7A1498'], [0.72, '#B0249E'], [1, '#D23AA8']], shade: [[0, '#7A5490'], [0.42, '#B58CC4'], [0.8, '#FFE2F6'], [1, '#FFF0FA']] },
  far: { color: [[0, '#8A2CA0'], [1, '#A0389E']], shade: [[0, '#C79ACB'], [1, '#D8AEDA']] },
  castle: { shade: [[0, '#FFCDE8'], [1, '#FFD6EC']] },
};
function dye(k) {
  const im = pic('night-' + k); if (!im || made['rage-' + k]) return; const cv = document.createElement('canvas'), w = cv.width = im.naturalWidth, h = cv.height = im.naturalHeight, c = cv.getContext('2d');
  const grade = (stops) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of stops) g.addColorStop(p, q); return g; };
  c.drawImage(im, 0, 0); if (DYE[k].color) { c.globalCompositeOperation = 'color'; c.globalAlpha = 0.86; c.fillStyle = grade(DYE[k].color); c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
  c.globalCompositeOperation = 'multiply'; c.fillStyle = grade(DYE[k].shade); c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-in'; c.drawImage(im, 0, 0); made['rage-' + k] = cv;
  if (globalThis.createImageBitmap) createImageBitmap(cv).then((b) => { made['rage-' + k] = b; cv.width = cv.height = 0; }).catch(() => { /* ใช้ผ้าใบเดิม */ });      // ภาพนิ่งวาดเร็วกว่าผ้าใบ และคืนหน่วยความจำของผ้าใบ
}
export const loadThroneAll = () => { loadThrone(); return sets.all; };
/** ภาพทุกผืนที่ถืออยู่ (ให้ stage-journey.js ส่งเข้าการ์ดจอก่อนสลับด่าน) */
export const thronePics = () => Object.values(pics);
export const throneOk = () => Object.keys(pics).length > 0 && Object.values(pics).every((im) => !im.failed);
/** ทิ้งภาพของฉากนี้ — loadThrone() เรียกใหม่ได้เสมอ */
export function dropThrone() { for (const k in pics) { pics[k].src = ''; delete pics[k]; } for (const k in made) { made[k].close?.(); delete made[k]; } for (const k in sets) delete sets[k]; }
export const pic = (k) => { if (made[k]) return made[k]; const im = pics[k]; return im && im.complete && im.naturalWidth ? im : null; };
/** หนึ่งชิ้นริมทางของชุดแสง look · (x, y) = กลางฐาน */
export function drawProp(ctx, look, k, x, y, s = 1, flip = false, sway = 0) {
  const im = pic(`${look}-props`), M = PROPS.list[k], q = PROPS.Q; if (!im || x < -M.w * s || x > W + M.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0); ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, -M.w / 2, M.low - M.h, M.w, M.h); ctx.restore();
}
/** ผืนที่ปักหมุดไว้กลางบัลลังก์ (far / castle) */
export function drawAt(ctx, look, k, M, x, y) { const im = pic(`${look}-${k}`); if (im) ctx.drawImage(im, x - M.x, y + M.low - M.h, M.w, M.h); }
