// src/town/river/dream.js
// ─────────────────────────────────────────────────────────────
// "แม่น้ำในฝัน" (ผู้ใช้ 31 ธ.ค. 2026: "แม่น้ำอัพเกรดให้สวยและสมจริงเหมือนอยู่ในโลกความฝัน · เก็บอันเก่าไว้")
//   ผิวน้ำ     dream-shader.js: น้ำใสไล่สี ลายแสงเหลือบรุ้ง ทางแสงใต้ดวงอาทิตย์/จันทร์ ประกายวิบวับ ไอหมอก · กลางคืนน้ำที่ถูกกวนเรืองแสง
//   เงาสะท้อน   เมืองทั้งฉากของเฟรมก่อน (ร้าน ต้นไม้ โคม ตัวน้อง) พลิกลงน้ำ บิดเป็นริ้วตามคลื่น — ผิวน้ำโปร่งเป็นช่วง ๆ ให้เห็นภาพนี้ข้างใต้
//              วาดด้วย 2D ไม่ส่งภาพเข้าโปรแกรมการ์ดจอ (iPhone ส่งภาพทุกเฟรมช้า · วัดไว้ใน rim-gl.js)
//   ของลอย     กลีบดอกไม้ไหลตามน้ำ (โคมดอกบัวเคยมี ผู้ใช้ให้เอาออก)
// คลื่นจริง/ก้นน้ำ/ช่องใต้สะพาน = ของเดิมใน water.js · ปิด = น้ำแบบเดิมทั้งหมด (เมืองเรียก dreamBegin(null))
// ─────────────────────────────────────────────────────────────
import { RIVER_B, WORLD_W } from '../layout.js';
import { lightFxLevel } from '../light-fx.js';
import { bake, put } from '../picnic/bake.js';
import { BANK } from './water.js';

const KEY = 'cookie-runner:town:newriver';
export const DREAM = { on: true };
try { const v = new URLSearchParams(location.search).get('river'); DREAM.on = v != null ? v !== '0' : localStorage.getItem(KEY) !== '0'; } catch { /* ค่าเริ่มต้น = แบบใหม่ */ }
export function setDream(v) { DREAM.on = !!v; if (!v) restDream(); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ } }
export const dreamOn = () => DREAM.on && lightFxLevel() > 0;

/**
 * ความแรงทั้งหมด (ปรับที่นี่ที่เดียว) [กลางวัน, แดดเย็น, กลางคืน]
 *   mirror เงาสะท้อน · web ลายแสงใต้น้ำ · star ประกาย · pearl เหลือบรุ้ง · path ทางแสงใต้ดวงบนฟ้า · mist ไอหมอกริมฝั่ง · lift ชดเชยม่านค่ำที่ทาทับน้ำอีกชั้น (ภาพสะท้อนมืดมาแล้วรอบหนึ่ง)
 */
export const FX = { mirror: [0.95, 1.15, 1.3], web: [0.8, 0.7, 0.6], star: [0.95, 1.1, 1.15], pearl: [0.05, 0.10, 0.09], path: [0.5, 0.95, 0.9], mist: [0.08, 0.40, 0.30], lift: [1, 1.08, 1.45] };
const PAL = {
  cs: [[0.76, 1.0, 1.03], [0.98, 0.93, 1.05], [0.66, 0.84, 1.03]], cd: [[0.24, 0.73, 0.87], [0.56, 0.58, 0.90], [0.30, 0.46, 0.80]],
  cc: [[1.0, 0.97, 0.84], [1.0, 0.82, 0.62], [0.52, 0.86, 1.0]], cr: [[0.84, 0.94, 1.0], [1.0, 0.80, 0.82], [0.52, 0.56, 0.98]],
  cw: [[0.42, 0.52, 0.78], [0.58, 0.42, 0.68], [0.26, 0.26, 0.64]], cl: [[1.0, 0.97, 0.82], [1.0, 0.76, 0.48], [0.80, 0.88, 1.0]],
  cm: [[1.0, 0.98, 1.0], [1.0, 0.82, 0.84], [0.72, 0.72, 1.0]], cg: [[0, 0, 0], [0, 0, 0], [0.20, 0.92, 0.95]], dark: [[0.42, 0.52, 0.66], [0.52, 0.40, 0.58], [0.29, 0.28, 0.52]],
};
const at3 = (S, v) => v[0] * S.day + v[1] * S.dusk + v[2] * S.night, mix3 = (S, k) => PAL[k][0].map((_, i) => at3(S, [PAL[k][0][i], PAL[k][1][i], PAL[k][2][i]]));
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };

let F = null;   // เฟรมนี้: { S, t, sun, lights } · null = น้ำแบบเดิม
/** ก่อนวาดพื้น · o = { S ช่วงเวลา, t เฟรม, x จุดใต้ดวงอาทิตย์/จันทร์ (จอ), a ความสว่างของดวง, lights โคมในเมือง } · null = ใช้น้ำแบบเดิม */
export function dreamBegin(o) { F = o; }
let look = null, lookS = null;
/** ค่าที่ส่งให้ตัวระบายน้ำ */
export function dreamLook(camX) {
  if (!F) return null; const { S } = F;
  if (lookS !== S) { lookS = S; look = { mist: at3(S, FX.mist) }; for (const k in PAL) look[k] = mix3(S, k); Object.assign(look, { shallow: look.cs, deep: look.cd, cau: look.cc, sky: look.cr, wall: look.cw }); }
  look.amt = [at3(S, FX.mirror) * (shot ? 1 : 0.6), at3(S, FX.web), at3(S, FX.star), at3(S, FX.pearl)];
  look.orb = [camX + F.x, at3(S, FX.path) * F.a, S.night]; return look;
}
let far = null, farS = null;
/** สีชุดเดียวกันโดยไม่ผูกกับปุ่มแม่น้ำ (น้ำตก ลำธาร วิวจากปราสาท ใช้แบบใหม่เสมอ) · x = จุดใต้ดวงบนฟ้า a = ความสว่างของดวง */
export function waterPal(S, x = 0, a = 0) {
  if (farS !== S) { farS = S; far = {}; for (const k in PAL) far[k] = mix3(S, k); }
  far.orb = [x, at3(S, FX.path) * a, S.night]; return far;
}
/** สีน้ำของเฟรมนี้ในพิกัดจอ (น้ำพุ) · null = ใช้แบบเดิม */
export const dreamPal = () => dreamLook(0);

// ── เงาสะท้อน ────────────────────────────────────────────────
const R = 1.5, FOOT = 338, TALL = 160, DEEP = RIVER_B - BANK, BEND = [1.6, 0.052], ROW = 1.5;   // R = จุดต่อหน่วย · FOOT = แนวที่ภาพเริ่มพลิก (โคนร้าน — ถนนกับเท้าโดนคันหินบังในมุมนี้) · BEND = ลึกลงไปในน้ำเห็นของสูงแค่ไหน (โค้ง: ใกล้ฝั่งสัดส่วนจริง ใกล้ตาเห็นยอดไม้กับโคม)
const SOFT = 0.5;   // ภาพที่เอาไปสะท้อนย่อเหลือเท่านี้ (จุดต่อหน่วย) = นุ่มเหมือนมองผ่านผิวน้ำ ไม่เห็นตา/ตัวหนังสือเป็นจุดคม ๆ
let M = null, N = null, W = null, shot = null, fresh = false;   // M = ภาพเมืองเฟรมก่อน · N = M ย่อให้นุ่ม · W = ภาพสะท้อนที่บิดแล้ว
/** เก็บภาพเมืองของเฟรมนี้ไว้สะท้อนเฟรมหน้า (หลังเปิดไฟกลางคืน ก่อนป้ายเหนือหัว) */
export function mirrorShot(c, k, camX, camY, vw) {
  if (!F) return;
  const w = Math.ceil(vw * R), h = Math.ceil(TALL * R); M ||= canvas(w, h).getContext('2d'); if (M.canvas.width !== w || M.canvas.height !== h) { M.canvas.width = w; M.canvas.height = h; }
  M.clearRect(0, 0, w, h); M.imageSmoothingQuality = 'low'; M.drawImage(c.canvas, 0, (FOOT - TALL + camY) * k, vw * k, TALL * k, 0, 0, vw * R, h);
  shot = { camX, vw }; fresh = true; const n = F.S.night + 0.5 * F.S.dusk; if (n < 0.05) return;
  M.globalCompositeOperation = 'lighter';   // โคมในน้ำยืดเป็นเส้นแสงยาว
  for (const l of F.lights) { if (l.x < camX - 40 || l.x > camX + vw + 40 || l.y < FOOT - TALL) continue; M.globalAlpha = Math.min(0.62, 0.5 * n * (l.w ?? 1)); M.drawImage(glowOf('255,190,112'), (l.x - camX - 15) * R, (l.y - FOOT + TALL - 78) * R, 30 * R, 170 * R); }
  M.globalAlpha = 1; M.globalCompositeOperation = 'source-over';
}
/** เติมเฉพาะกรอบรอบตัวน้องลงภาพสะท้อน (มีป้ายเหนือหัวอยู่ = เก็บฉากไปก่อนวาดป้ายแล้ว) · list = [[x, y เท้า, ขนาด]] */
export function mirrorPatch(c, k, camX, camY, list) {
  if (!F || !shot) return;
  for (const [x, y, s = 1] of list) { const w = 78 * s, h = 92 * s, X = x - w / 2, Y = Math.max(FOOT - TALL, y - h + 5); if (X > camX + shot.vw || X + w < camX) continue; M.drawImage(c.canvas, (X - camX) * k, (Y + camY) * k, w * k, (y + 5 - Y) * k, (X - camX) * R, (Y - FOOT + TALL) * R, w * R, (y + 5 - Y) * R); }
}
const riseAt = (d) => BEND[0] * d + BEND[1] * d * d;
/** ภาพสะท้อนของช่วงที่เห็น ลงแถบแม่น้ำ (ก่อนแปะผิวน้ำ) */
export function drawMirror(c, camX, vw) {
  if (fresh && shot) {
    const w = Math.ceil(shot.vw * SOFT), h = Math.ceil(TALL * SOFT); N ||= canvas(w, h).getContext('2d'); if (N.canvas.width !== w || N.canvas.height !== h) { N.canvas.width = w; N.canvas.height = h; }
    N.imageSmoothingQuality = 'medium'; N.globalCompositeOperation = 'copy'; N.drawImage(M.canvas, 0, 0, shot.vw * R, TALL * R, 0, 0, shot.vw * SOFT, TALL * SOFT);
    N.globalCompositeOperation = 'lighten'; N.fillStyle = `rgb(${mix3(F.S, 'dark').map((v) => Math.round(v * 255))})`; N.fillRect(0, 0, w, h); fresh = false;   // ดำสนิท (ตา เส้นขอบ ตัวหนังสือ) ในน้ำจริงไม่ดำ — ไม่งั้นเห็นเป็นจุดเปื้อน
  }
  const { S, t } = F, w = Math.ceil(vw * R), h = Math.ceil(DEEP * R); W ||= canvas(w, h).getContext('2d'); if (W.canvas.width !== w || W.canvas.height !== h) { W.canvas.width = w; W.canvas.height = h; }
  const sky = mix3(S, 'cr').map((v) => Math.round(v * 255)); W.setTransform(1, 0, 0, 1, 0, 0); W.globalAlpha = 1; W.globalCompositeOperation = 'source-over'; W.fillStyle = `rgb(${sky})`; W.fillRect(0, 0, w, h);
  if (shot && shot.vw === vw && Math.abs(shot.camX - camX) < 200) {
    const off = (shot.camX - camX) * R;
    W.setTransform(1, 0, 0, -1, 0, h); W.imageSmoothingQuality = 'low';   // พลิกหัวลง
    for (const [alpha, p, v] of [[1, 0, 1], [0.46, 2.1, -0.8]]) {   // สองชุดคนละจังหวะ = ผิวน้ำหลายเหลี่ยม ภาพนุ่ม ไม่เป็นขั้น
      W.globalAlpha = alpha;
      for (let y = 0; y < h; y += ROW) {
        const d = y / R, a = riseAt(d), b = riseAt((y + ROW) / R), dx = (Math.sin(d * 0.46 + t * 0.042 * v + p) * 1.0 + Math.sin(d * 0.93 - t * 0.066 * v + p * 2) * 0.42 + Math.sin(d * 0.17 + t * 0.018 + p) * 1.2) * (0.30 + d * 0.038);
        W.drawImage(N.canvas, 0, (TALL - b) * SOFT, vw * SOFT, (b - a) * SOFT, off + (dx - 7) * R, h - y - ROW, w + 14 * R, ROW);
      }
    }
    W.setTransform(1, 0, 0, 1, 0, 0); W.globalAlpha = 0.09; W.fillRect(0, 0, w, h);   // อมสีฟ้านิด ๆ ให้เป็นพาสเทล (สีฟ้ายังค้างอยู่ใน fillStyle)
    W.globalAlpha = 0.26; W.globalCompositeOperation = 'soft-light'; W.fillStyle = '#FFFFFF'; W.fillRect(0, 0, w, h); W.globalCompositeOperation = 'source-over'; W.globalAlpha = 1;
    const g = 1 - 1 / at3(S, FX.lift); if (g > 0.01) { W.globalCompositeOperation = 'color-dodge'; const v = Math.round(g * 255); W.fillStyle = `rgb(${v},${v},${v})`; W.fillRect(0, 0, w, h); W.globalCompositeOperation = 'source-over'; }
  }
  c.drawImage(W.canvas, 0, 0, w, h, camX, BANK, w / R, h / R);
}

// ── ของลอยน้ำ ────────────────────────────────────────────────
const glows = {};
function glowOf(rgb) {
  let cv = glows[rgb]; if (cv) return cv;
  cv = glows[rgb] = canvas(64, 64); const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [p, a] of [[0, 1], [0.18, 0.7], [0.42, 0.28], [0.7, 0.07], [1, 0]]) r.addColorStop(p, `rgba(${rgb},${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return cv;
}
const rnd = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
const PETAL = [['#FFF4F8', '#FFB3CE'], ['#FFFFFF', '#F6C4E4'], ['#FFF6EC', '#FFC9B0']];
const petal = (v) => bake('water:petal' + v, [-6, -4, 12, 9], 6, (g) => {
  const [a, b] = PETAL[v], q = g.createLinearGradient(-4, -2.4, 4, 2.4); q.addColorStop(0, a); q.addColorStop(1, b);
  g.fillStyle = 'rgba(40,70,130,.20)'; g.beginPath(); g.ellipse(0.5, 1.7, 4.4, 1.9, 0, 0, 7); g.fill();
  g.fillStyle = q; g.beginPath(); g.moveTo(-4.8, 0.3); g.bezierCurveTo(-3.6, -3, 2, -3.4, 4.8, -0.9); g.bezierCurveTo(4.1, -0.3, 4.2, 0.2, 4.9, 0.7); g.bezierCurveTo(2.2, 2.7, -3.2, 2.7, -4.8, 0.3); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-0.8, -0.8, 2.6, 0.7, -0.12, 0, 7); g.fill();
});
const NP = Math.round(WORLD_W / 88), LONG = WORLD_W + 500;
/** กลีบดอกไม้ไหลตามน้ำ (บนผิวน้ำ ใต้สะพาน/เรือ/ใบบัว) */
export function drawPetals(c, camX, vw, level) {
  const { S, t } = F; c.save(); c.globalAlpha = 1 - 0.35 * S.night;
  for (let i = 0; i < NP; i++) {
    const x = ((rnd(i) * LONG + t * (0.10 + 0.12 * rnd(i + 0.3))) % LONG) - 250; if (x < camX - 10 || x > camX + vw + 10) continue;
    const y = BANK + 5 + rnd(i + 0.7) * (DEEP - 9), s = (0.62 + 0.5 * rnd(i + 0.5)) * (0.8 + 0.35 * (y - BANK) / DEEP), z = level(x, y);
    c.save(); c.translate(x, y + z * 0.8 + Math.sin(t * 0.03 + i) * 0.5); c.rotate(Math.sin(t * 0.008 + i * 2.4) * 0.5 + z * 0.05); c.scale(rnd(i + 0.9) < 0.5 ? s : -s, s); put(c, petal(i % 3)); c.restore();
  }
  c.restore();
}
// ประกายดาวบนผิวน้ำ (หลังม่านค่ำ จึงสว่างจริงตอนกลางคืน) — ถี่ขึ้นตามทางแสงใต้ดวงอาทิตย์/จันทร์
let star = null;
function starOf() {
  if (star) return star; star = canvas(64, 64); const g = star.getContext('2d'); g.globalCompositeOperation = 'lighter';
  const spot = (sx, sy, a) => { g.save(); g.translate(32, 32); g.scale(sx, sy); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(255,255,255,${a})`); r.addColorStop(0.3, `rgba(255,252,244,${a * 0.42})`); r.addColorStop(1, 'rgba(255,240,250,0)'); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  spot(31, 1.9, 1); spot(1.9, 24, 0.95); spot(10, 10, 0.75); return star;
}
const CELL = 30;
export function drawStars(c, camX, vw, hidden) {
  if (!F) return; const { S, t } = F, k = at3(S, FX.star) * 0.85, wide = 130; c.save(); c.globalCompositeOperation = 'screen';
  for (let i = Math.floor(camX / CELL); i <= (camX + vw) / CELL; i++) for (let j = 0; j < 2; j++) {
    const n = i * 2 + j, x = (i + rnd(n + 0.21)) * CELL, near = Math.exp(-(((x - camX - F.x) / wide) ** 2)) * F.a, a = Math.max(0, Math.sin(t * (0.017 + 0.02 * rnd(n + 0.5)) + rnd(n + 0.33) * 40)) ** 10 * (0.34 + 0.66 * near) * k;
    if (a < 0.03 || (rnd(n + 0.77) > 0.5 + 0.5 * near) || hidden(x)) continue;
    const y = BANK + 5 + rnd(n + 0.9) * (DEEP - 10), z = (6 + 6 * rnd(n + 0.12)) * (0.7 + 0.3 * a); c.globalAlpha = Math.min(1, a); c.drawImage(starOf(), x - z, y - z, z * 2, z * 2);
  }
  c.restore();
}
/** ออกจากเมือง/กลับไปใช้แบบเดิม: คืนหน่วยความจำ */
export function restDream() { F = shot = null; fresh = false; for (const g of [M, N, W]) if (g) g.canvas.width = g.canvas.height = 1; }
