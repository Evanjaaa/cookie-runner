// src/render/journey/hero.js
// ─────────────────────────────────────────────────────────────
// ท่าน้องระหว่างเดินทางและตอนฉลอง — ใช้ท่าวิ่ง ท่ายืนหันข้าง และชุดหน้าเดิมทั้งหมด ไม่มีภาพใหม่
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../../config.js';
import { coverExt } from '../cover-ext.js';
import { drawCat2, mojiSkin } from '../cat2.js';
import { drawCat2Run, drawRunShadow, RUN_K, stepRunAnim } from '../cat2-run.js';
import { dot, puff } from '../jungle.js';
import { drawStageTitle, twinkle } from './card.js';

const { W, H } = VIEW, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const FACE = { glad: { eye: 'sparkling', mouth: 'happy' }, brave: { eye: 'half', mouth: 'sulky' }, shout: { eye: 'half', mouth: 'yawn' }, breath: { eye: 'closed', mouth: 'sulky' }, shock: { eye: 'shocked', mouth: 'shocked' } };

/** วิ่งปกติ แค่เปลี่ยนสีหน้า */
export const runCat = (skin, { speed, face }) => ({ speed: Math.max(0.6, speed), key: 'trip' + (face || ''), ...(FACE[face] ? { face: FACE[face] } : {}) });

/** น้องฮึดสู้: สูดหายใจกี่วินาทีก่อนร้อง "ฮึบ!" · กระทืบเท้าสองทีหลังจากนั้น */
export const SPIRIT = { pop: 0.45, stomp: [0.72, 0.94] };
const stompAt = (t) => { for (const s of SPIRIT.stomp) if (t >= s && t < s + 0.17) return Math.sin((t - s) / 0.17 * Math.PI); return 0; };

/**
 * ยืนหันข้างหน้าประตู · t = วินาทีในท่านั้น
 *   quake = พื้นไหว ตัวสั่น หันมองซ้ายขวาแล้วเงยมองฟ้า · bang = ประตูกระแทกตรงหน้า ตัวเด้งลอย · look = เงยมองประตู
 *   spirit = ฮึดสู้: สูดหายใจ → "ฮึบ!" → กระทืบเท้า → ย่อตัวเอนไปข้างหน้า (k = ย่อก่อนพุ่ง 0–1)
 */
export function standCat(skin, { act, t, k = 0 }) {
  const moji = mojiSkin(skin); let face = null, dx = 0, hop = 0, s = {};
  if (act === 'quake') { face = FACE.shock; dx = Math.sin(t * 64) * 1.5; const up = ease((t - 0.2) / 0.3); s = { lean: -0.05 * up, tilt: 0.05 * Math.sin(t * 9) * (1 - up) - 0.15 * up }; }
  else if (act === 'bang') { face = FACE.shock; const u = clamp(t / 0.42), land = Math.max(0, t - 0.42), q = Math.exp(-land * 11) * Math.cos(land * 24); hop = u < 1 ? Math.sin(u * Math.PI) * 40 : 0; dx = u < 1 ? 0 : Math.sin(t * 60) * 0.7; s = u < 1 ? { sy: 0.07 * (1 - u), sx: -0.04 * (1 - u), lean: -0.16 * Math.sin(u * Math.PI), tilt: -0.08 } : { sy: -0.13 * q, sx: 0.09 * q, tilt: -0.1, lean: -0.03 }; }
  else if (act === 'look') s = { tilt: -0.08, lean: -0.02 };
  else if (act === 'spirit') {
    const P = SPIRIT.pop, u = clamp(t / P), after = Math.max(0, t - P), q = Math.exp(-after * 9) * Math.cos(after * 25), stomp = stompAt(t); face = t < P ? FACE.breath : after < 0.26 ? FACE.shout : FACE.brave; hop = stomp * 9;
    s = t < P ? { sy: 0.085 * ease(u), sx: -0.035 * ease(u), lean: -0.07 * ease(u), tilt: -0.07 * ease(u) } : { sy: -0.15 * q - 0.11 * k, sx: 0.11 * q + 0.08 * k, lean: 0.05 * (1 - q) + 0.1 * k, tilt: 0.05 * k }; if (after > 0) dx = Math.sin(t * 70) * 0.8 * Math.exp(-after * 3);
  }
  return {
    speed: 0, stand: true, key: `gate|${act}|${Math.round(t * 60)}`, dx, hop,
    paint: (c, x, y, sc, r, tick) => drawCat2(c, x, y, sc / 0.93, { ...moji, face: { ...moji.face, ...face } }, tick, { k: 1, shape: { turn: -0.6, noHang: 1, armFar: 1, side: 1, ...s } }),
  };
}

const GOLDEN = () => dot('255,214,110', 'jhgold'), FLAME = () => dot('255,148,84', 'jhflame'), CORE = () => dot('255,250,226', 'jhcore'), SOFT = () => dot('248,238,250', 'jhsoft');
/** พลังใจของน้องตอนฮึดสู้ · t = วินาทีของท่า spirit · back = ชั้นหลังตัว (แสงทองลุกรอบตัว) / ชั้นหน้า (ลมออกจมูก ฝุ่นกระทืบเท้า) · k = จางลงตอนออกวิ่ง */
export function drawSpirit(ctx, x, y, t, k, back) {
  const a = t - SPIRIT.pop; if (k <= 0) return; ctx.save();
  if (back) {
    if (a < 0) { const u = clamp(t / SPIRIT.pop); for (let i = 0; i < 10; i++) { const q = i / 10 * Math.PI * 2 + 0.3, p = clamp(u * 1.5 - i * 0.04), d = 96 * (1 - p) + 20; puff(ctx, GOLDEN(), x + Math.cos(q) * d, y - 44 + Math.sin(q) * d * 0.8, 9, 9, 0.8 * Math.sin(p * Math.PI)); } }      // แสงไหลเข้าหาตัวตอนสูดหายใจ
    else {
      const on = clamp(a / 0.12) * k, beat = 0.86 + 0.14 * Math.sin(t * 17); puff(ctx, FLAME(), x, y - 44, 104 * beat, 100 * beat, 0.62 * on); puff(ctx, GOLDEN(), x, y - 42, 78, 82 * beat, 0.8 * on);
      for (let i = 0; i < 16; i++) { const p = (t * (1.1 + (i % 4) * 0.22) + i * 0.137) % 1, side = ((i * 5) % 16 - 7.5) / 7.5; puff(ctx, i % 3 ? GOLDEN() : FLAME(), x + side * (50 - p * 24) + Math.sin(t * 8 + i) * 4, y - 6 - p * 116, 13 * (1 - p * 0.5), 27 * (1 - p * 0.35), 0.75 * Math.sin(p * Math.PI) * on); }
      if (a < 0.4) { const u = a / 0.4, e = 1 - (1 - u) ** 3; ctx.translate(x, y - 46); ctx.globalAlpha = (1 - u) * 0.95; ctx.fillStyle = '#FFE9A6'; for (let i = 0; i < 14; i++) { const q = i / 14 * Math.PI * 2 + 0.1, long = i % 2 ? 1 : 0.72, r0 = 40 + e * 52, r1 = r0 + 40 * long * (1 - u * 0.6), w = 0.05; ctx.beginPath(); ctx.moveTo(Math.cos(q - w) * r0, Math.sin(q - w) * r0); ctx.lineTo(Math.cos(q) * r1, Math.sin(q) * r1); ctx.lineTo(Math.cos(q + w) * r0, Math.sin(q + w) * r0); ctx.closePath(); ctx.fill(); } }      // แฉกแสงพุ่งออกตอนร้อง "ฮึบ!"
    }
  } else {
    if (a > 0 && a < 0.3) puff(ctx, CORE(), x, y - 44, 60, 58, 0.5 * (1 - a / 0.3));
    for (const s of [0.3, 0.42]) { const u = (a - s) / 0.5; if (u > 0 && u < 1) for (let i = 0; i < 3; i++) puff(ctx, SOFT(), x + 36 + u * (34 + i * 13), y - 46 + (s > 0.4 ? 5 : 0) - u * (4 + i * 5), 7 + u * 13, 6 + u * 9, 0.85 * (1 - u) * k); }      // ลมออกจมูกฟืดฟาด
    for (const s of SPIRIT.stomp) { const u = (t - s - 0.17) / 0.42; if (u > 0 && u < 1) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) puff(ctx, SOFT(), x + d * (14 + u * (24 + i * 15)), y - 3 - u * (5 + i * 5), 9 + u * 17, 6 + u * 9, 0.75 * (1 - u) * k); }
  }
  ctx.restore();
}

/** วาดท่ายืนกับท่าฉลองลงผ้าใบเล็กหนึ่งรอบก่อนเริ่มเล่น ภาพชิ้นส่วนจะพร้อมใช้ ไม่สะดุดตอนถึงฉากจริง */
export function warmHero(skin) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 220; const c = cv.getContext('2d'), moji = mojiSkin(skin);
  for (const [act, t] of [['look', 0.2], ['quake', 0.6], ['bang', 0.2], ['spirit', 0.1], ['spirit', 0.5], ['spirit', 1.2]]) standCat(skin, { act, t, k: 1 }).paint(c, 110, 200, 1, null, 0);
  drawCat2(c, 110, 200, 1, { ...moji, face: { ...moji.face, ...FACE.glad } }, 0, { k: 1, shape: { wave: 1, mood: 'happy' } });
}

/** ชนะบอส: ชะลอวิ่ง → หันมาโบกมือ กระโดดดีใจ · t < 0 = ยังวิ่งอยู่ */
export function drawVictoryCat(ctx, skin, { x, y, t, v, player, anim, tick, catS }) {
  drawRunShadow(ctx, x, y, catS); const sc = catS * RUN_K;
  if (t < 0) { const r = stepRunAnim(anim, player, { catId: skin.id, outfit: skin.outfit?.id, hurt: 0, dead: false, mood: 'happy', tired: 0, gait: 1, speed: Math.max(0.6, v), stand: false, scale: sc, keep: true, dt: 1 }); drawCat2Run(ctx, x, y, sc, skin, tick, r, { face: { ...mojiSkin(skin).face, ...FACE.glad } }); return; }
  const moji = mojiSkin(skin), u = t % 1.5, hop = u < 0.44 ? Math.sin(u / 0.44 * Math.PI) * 17 : 0, land = u > 0.44 && u < 0.6 ? 1 - (u - 0.44) / 0.16 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(1 + land * 0.04, 1 - land * 0.05); drawCat2(ctx, 0, -hop, sc / 0.93, { ...moji, face: { ...moji.face, ...FACE.glad } }, tick, { k: 1, shape: { wave: 1, mood: 'happy' } }); ctx.restore();
}

const hash = (n) => { const s = Math.sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); }, PETAL = ['#FFC1DA', '#FFE28A', '#FFFFFF', '#D9C2FF', '#BDF0D8'];
/** กลีบดอกไม้กับประกายโปรยลงมา + ป้ายชนะบอส (k = เห็นแค่ไหน) */
export function drawParty(ctx, t, victory, k) {
  if (t <= 0) return; const e = coverExt(ctx), high = H + e.top + e.bottom + 60, a = clamp(t / 0.8); ctx.save();
  for (let i = 0; i < 46; i++) {
    const s = 0.6 + hash(i) * 0.7, y = -e.top - 30 + ((t * (52 + hash(i + 50) * 60) + hash(i + 9) * high) % high), x = hash(i + 200) * W + Math.sin(t * 1.4 + i) * 26, spin = t * (1.4 + hash(i + 3) * 2) + i;
    if (t * 90 < hash(i + 9) * high * 0.4) continue; ctx.save(); ctx.globalAlpha = a * 0.92; ctx.translate(x, y); ctx.rotate(spin * 0.6); ctx.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(spin)))); ctx.fillStyle = PETAL[i % PETAL.length];
    ctx.beginPath(); ctx.moveTo(0, -7); ctx.bezierCurveTo(7, -6, 6, 5, 0, 8); ctx.bezierCurveTo(-6, 5, -7, -6, 0, -7); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = a; for (let i = 0; i < 16; i++) twinkle(ctx, hash(i + 70) * W, -e.top + hash(i + 80) * (300 + e.top), 5 + hash(i) * 5, Math.max(0, Math.sin(t * 2.6 + i * 1.7)), i % 2 ? '#FFF0A8' : '#FFFFFF');
  ctx.restore(); if (k > 0) drawStageTitle(ctx, { no: 'จบการผจญภัย', name: victory.title, text: victory.text, boss: true, k, out: 0, t });
}
