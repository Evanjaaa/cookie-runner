// src/town/play/peek.js — มินิเกม "จ๊ะเอ๋เจ้าเหมียว" (Peek-a-Meow · ผู้ใช้ 18 ธ.ค. 2026)
// แบบตีตัวตุ่นแต่น่ารัก: น้องที่ลงเล่นผลัดกันโผล่จากที่ซ่อน 6 จุด แตะทันก่อนน้องหลบ = 10 คะแนน + หัวใจ + เสียงเหมียว
//   โผล่หูก่อน → โผล่หัวพร้อมอุ้งเท้าเกาะขอบ → (แตะโดน) หลับตายิ้ม → หลบกลับ · แตะไม่ทัน = ไม่ได้ไม่เสีย แต่คอมโบเริ่มใหม่
//   30 วินาที ยิ่งท้ายเกมยิ่งโผล่/หลบไว และโผล่พร้อมกันได้หลายจุด (ไม่เกินจำนวนน้องที่ลงเล่น สูงสุด 3)
// ไฟล์นี้ = กติกา + วาดลง canvas (ห้องเป็นภาพ DOM ข้างหลัง · ตัวเลข/ปุ่มบนจอ = index.js)
// ผังที่ซ่อนอยู่ peek-layout.js — เพิ่มที่ซ่อนใหม่ได้ที่นั่น
import { SPOTS, FIELD, ROOM } from './peek-layout.js';
import { img } from './art.js';
import { catSprite, tickSprites, BOX_W, FOOT, PAD } from '../feed/cat-sprites.js';
import { CHIBI_LOOKS } from '../../render/chibi.js';

export const PEEK_TIME = 30;
export const PEEK_ART = ['peek-room', ...SPOTS.map((s) => `peek-front-${s.id}`)];
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const easeOut = (k) => 1 - (1 - k) ** 3, outBack = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
// ตำแหน่งเท้าน้องใต้ขอบที่ซ่อน (หน่วยจิบิ × s): ซ่อน → โผล่หู → โผล่หัว
const HIDE = 450, EARS = 318, UP = 92;
const BACK = SPOTS.filter((s) => s.back), FRONT = SPOTS.filter((s) => !s.back), ORDER = [...BACK, ...FRONT];

function clipOf(g, s) {
  const k = s.clip; g.beginPath();
  if (k.ellipse) g.ellipse(k.ellipse.cx, k.ellipse.cy, k.ellipse.rx, k.ellipse.ry, 0, 0, TAU);
  else if (k.arch) { const { cx, base, hw, top } = k.arch; g.moveTo(cx - hw, base); g.lineTo(cx - hw, top + hw); g.arc(cx, top + hw, hw, Math.PI, 0); g.lineTo(cx + hw, base); g.closePath(); }
  else { const [x0, y0, x1, y1] = k.rect; g.rect(x0, y0, x1 - x0, y1 - y0); }
  g.clip();
}
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.95, -s * 1.05, 0, -s * 0.42); g.bezierCurveTo(s * 0.95, -s * 1.05, s * 1.5, -s * 0.1, 0, s * 0.9); g.closePath(); }

/**
 * cats: [{ id, name, look }] น้องที่ลงเล่น · on: { score(score, combo, pts, x, y), miss(), end({ score, hits, best, peeks }) }
 */
export function createPeek({ cv, sfx = () => {}, on = {} }) {
  const g = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, u = 1, ox = 0, oy = 0;
  let cats = [], pops = [], fx = [], T = 0, left = PEEK_TIME, running = false, over = false, next = 0.6, lastSpot = null;
  let score = 0, combo = 0, best = 0, hits = 0, peeks = 0;
  const mem = new Map();

  function resize(w, h, d) {
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    u = Math.min(h / FIELD.h, w / FIELD.w); ox = (w - FIELD.w * u) / 2; oy = h - FIELD.h * u;
  }
  /** ภาพห้องข้างหลัง (DOM) วางตรงไหน: { x, y, w, h } หน่วยพิกเซลจอ */
  const roomBox = () => ({ x: ox - ROOM.fx * u, y: oy - ROOM.fy * u, w: ROOM.w * u, h: ROOM.h * u });
  const toField = (x, y) => [(x - ox) / u, (y - oy) / u];

  function reset(list) {
    cats = list.slice(); pops = []; fx = []; T = 0; left = PEEK_TIME; running = false; over = false; next = 0.5; lastSpot = null;
    score = combo = best = hits = peeks = 0;
  }
  const level = () => clamp(1 - left / PEEK_TIME, 0, 1);
  function spawn() {
    const k = level(), out = new Set(pops.map((p) => p.cat.id)), busy = new Set(pops.map((p) => p.spot.id));
    const free = SPOTS.filter((s) => !busy.has(s.id) && s.id !== lastSpot), idle = cats.filter((c) => !out.has(c.id));
    if (!free.length || !idle.length) return false;
    const spot = free[(Math.random() * free.length) | 0], cat = idle[(Math.random() * idle.length) | 0];
    lastSpot = spot.id; peeks++;
    pops.push({ spot, cat, ph: 'ears', t: 0, rise: 0, ears: lerp(0.5, 0.2, k) * rnd(0.85, 1.15), up: lerp(1.3, 0.62, k) * rnd(0.9, 1.15), hit: false, wig: rnd(0, TAU), look: rnd(-0.4, 0.4) });
    sfx('kitHop', 1.25 + Math.random() * 0.2);
    return true;
  }
  function step(dt) {
    T += dt;
    for (const p of pops) stepPop(p, dt);
    pops = pops.filter((p) => p.ph !== 'gone');
    for (const f of fx) { f.t += dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.g) f.vy += f.g * dt; }
    fx = fx.filter((f) => f.t < f.life);
    if (!running) return;
    left = Math.max(0, left - dt);
    if (left <= 0) { finish(); return; }
    next -= dt;
    const k = level(), cap = Math.min(cats.length, k < 0.18 ? 1 : k < 0.55 ? 2 : 3);
    if (next <= 0 && pops.filter((p) => !p.hit && p.ph !== 'down').length < cap) { spawn(); next = lerp(1.05, 0.42, k) * rnd(0.8, 1.2); }
    else if (next <= 0) next = 0.1;
  }
  function stepPop(p, dt) {
    p.t += dt;
    if (p.ph === 'ears') { p.rise = easeOut(clamp(p.t / 0.22, 0, 1)) * 0.3; if (p.t >= p.ears) { p.ph = 'rise'; p.t = 0; sfx('pop'); } }
    else if (p.ph === 'rise') { p.rise = 0.3 + 0.7 * outBack(clamp(p.t / 0.2, 0, 1), 1.3); if (p.t >= 0.2) { p.ph = 'up'; p.t = 0; p.rise = 1; } }
    else if (p.ph === 'up') { if (p.t >= p.up) { p.ph = 'down'; p.t = 0; if (running) miss(p); } }
    else if (p.ph === 'happy') { p.rise = 1; if (p.t >= 0.5) { p.ph = 'down'; p.t = 0; } }
    else if (p.ph === 'down') { const d = p.hit ? 0.2 : 0.16; p.rise = Math.min(p.rise, 1) * (1 - easeOut(clamp(p.t / d, 0, 1))); if (p.t >= d) p.ph = 'gone'; }
  }
  function miss(p) {
    if (combo > 0) { combo = 0; on.score?.(score, combo, 0); }
    on.miss?.(p);
  }
  function finish() {
    if (over) return;
    running = false; over = true;
    for (const p of pops) if (!p.hit && p.ph !== 'down') { p.ph = 'down'; p.t = 0; }
    on.end?.({ score, hits, best, peeks });
  }
  /** แตะจอ (พิกัดพิกเซลจอ) → true = โดนน้อง */
  function tap(sx, sy) {
    if (!running) return false;
    const [x, y] = toField(sx, sy);
    let hitP = null, bd = Infinity;
    for (const p of pops) {
      if (p.hit || (p.ph !== 'ears' && p.ph !== 'rise' && p.ph !== 'up')) continue;
      const s = p.spot.s, [hx, hy] = headAt(p), d = ((x - hx) / (170 * s)) ** 2 + ((y - hy) / (175 * s)) ** 2;
      if (d < 1 && d < bd) { bd = d; hitP = p; }
    }
    if (!hitP) { fx.push({ k: 'ring', x, y, t: 0, life: 0.35 }); return false; }
    const p = hitP; p.hit = true; p.ph = 'happy'; p.t = 0; p.rise = Math.max(p.rise, 0.62);
    combo++; best = Math.max(best, combo); hits++;
    const pts = 10 + Math.min(10, Math.floor(combo / 5) * 5);
    score += pts;
    const [hx, hy] = headAt(p);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42 + rnd(-0.12, 0.12), v = rnd(260, 420); fx.push({ k: 'heart', x: hx, y: hy - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 620, t: 0, life: rnd(0.7, 0.95), s: rnd(14, 24), c: ['#FF7FAE', '#FFA6C9', '#FF5C96'][i % 3], r: rnd(-0.5, 0.5) }); }
    for (let i = 0; i < 5; i++) { const a = rnd(0, TAU), v = rnd(120, 260); fx.push({ k: 'star', x: hx, y: hy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.5, s: rnd(8, 13) }); }
    fx.push({ k: 'pts', x: hx, y: hy - 190 * p.spot.s - 20, vy: -70, t: 0, life: 0.9, txt: `+${pts}`, big: pts > 10 });
    sfx('kitMeow', 1.1 + Math.random() * 0.25); sfx('pop');
    if (combo > 0 && combo % 5 === 0) sfx('fillDone');
    on.score?.(score, combo, pts, ox + hx * u, oy + hy * u);
    return true;
  }
  const headAt = (p) => { const s = p.spot.s; return [p.spot.x, footY(p) - 200 * s]; };
  const footY = (p) => p.spot.lip + lerp(HIDE, p.rise <= 0.3 ? lerp(HIDE, EARS, p.rise / 0.3) : lerp(EARS, UP, (p.rise - 0.3) / 0.7), 1) * p.spot.s;

  // ═══════════════ วาด ═══════════════
  function drawCat(p) {
    const s = p.spot.s, px = s * u * dpr, fy = footY(p), happy = p.ph === 'happy' || (p.hit && p.ph === 'down');
    const m = mem.get(p.cat.id) || {}; mem.set(p.cat.id, m);
    const e = catSprite(m, { look: p.cat.look, t: T * 60, tb: T * 60 + p.wig * 40, px, open: happy ? 0 : undefined, mouth: happy ? 0.85 : p.ph === 'ears' ? 0 : 0.18, ear: happy ? 0.12 * Math.sin(p.t * 30) : p.ph === 'ears' ? 0.06 * Math.sin(T * 14 + p.wig) : 0, gaze: happy ? null : { x: p.look, y: 0.2 } });
    if (!e) return;
    const k = 1 / dpr, wob = happy ? Math.sin(p.t * 24) * 0.05 * (1 - p.t / 0.5) : 0;
    g.save(); clipOf(g, p.spot);
    g.translate(p.spot.x, fy); g.rotate(wob); g.scale(1 / (u * dpr), 1 / (u * dpr));
    g.drawImage(e.cv, -(PAD + BOX_W / 2) * px, -(PAD + FOOT) * px);
    g.restore();
  }
  function drawPaws(p) {
    if (p.ph === 'ears' || p.rise < 0.32) return;
    const s = p.spot.s, look = CHIBI_LOOKS[p.cat.look] || CHIBI_LOOKS.soft, k = clamp((p.rise - 0.3) / 0.7, 0, 1), y = p.spot.lip + (1 - k) * 40 * s - 4 * s;
    const fur = look.cream || look.fur, rim = look.rim || 'rgba(200,150,140,1)';
    g.save(); g.beginPath(); g.rect(p.spot.x - 200 * s, y - 60 * s, 400 * s, (p.spot.lip - y) + 70 * s); g.clip();
    for (const sg of [-1, 1]) {
      const x = p.spot.x + sg * 60 * s;
      g.save(); g.translate(x, y); g.rotate(sg * -0.12);
      g.fillStyle = 'rgba(90,50,110,.18)'; g.beginPath(); g.ellipse(2 * s, 10 * s, 34 * s, 20 * s, 0, 0, TAU); g.fill();
      const gr = g.createLinearGradient(0, -24 * s, 0, 22 * s); gr.addColorStop(0, fur); gr.addColorStop(1, rim); g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 33 * s, 24 * s, 0, 0, TAU); g.fill();
      g.fillStyle = fur; g.beginPath(); g.ellipse(0, -3 * s, 29 * s, 19 * s, 0, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(120,70,80,.45)'; g.lineWidth = 2.6 * s; g.lineCap = 'round';
      for (const dx of [-10, 10]) { g.beginPath(); g.moveTo(dx * s, 6 * s); g.lineTo(dx * s, 16 * s); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-12 * s, -11 * s, 9 * s, 5 * s, -0.3, 0, TAU); g.fill();
      g.restore();
    }
    g.restore();
  }
  function drawFx() {
    for (const f of fx) {
      const k = f.t / f.life;
      if (f.k === 'heart') { g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; g.translate(f.x, f.y); g.rotate(f.r); const s = f.s * (0.6 + 0.4 * easeOut(Math.min(1, k * 4))); heartPath(g, s); g.fillStyle = f.c; g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-s * 0.42, -s * 0.3, s * 0.22, s * 0.14, -0.5, 0, TAU); g.fill(); g.restore(); }
      else if (f.k === 'star') { g.save(); g.globalAlpha = 1 - k; g.translate(f.x, f.y); g.rotate(k * 3); const s = f.s * (1 - k * 0.5); g.fillStyle = '#FFE58A'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? s * 0.35 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
      else if (f.k === 'pts') { g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; const s = outBack(Math.min(1, k * 5)); g.translate(f.x, f.y); g.scale(s, s); g.font = `700 ${f.big ? 54 : 46}px Mali, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#FFFFFF'; g.strokeText(f.txt, 0, 0); g.fillStyle = f.big ? '#FF5C96' : '#9246BC'; g.fillText(f.txt, 0, 0); g.restore(); }
      else if (f.k === 'ring') { g.save(); g.globalAlpha = 0.6 * (1 - k); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.arc(f.x, f.y, 16 + k * 40, 0, TAU); g.stroke(); g.restore(); }
    }
  }
  function draw() {
    tickSprites();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr); g.imageSmoothingQuality = 'high';
    for (const s of ORDER) {
      const list = pops.filter((p) => p.spot === s && p.rise > 0.001); if (!list.length) continue;
      for (const p of list) drawCat(p);
      const im = img(`peek-front-${s.id}`); if (im) { const [x, y, w, h] = s.front; g.drawImage(im, x, y, w, h); }
      for (const p of list) drawPaws(p);
    }
    drawFx();
  }

  return {
    resize, reset, step, draw, tap, roomBox,
    start() { running = true; over = false; },
    get running() { return running; }, get over() { return over; },
    get left() { return left; }, get score() { return score; }, get combo() { return combo; }, get best() { return best; },
    get u() { return u; }, get pops() { return pops; },
    /** ทดสอบ: จุดกลางหัวน้องที่โผล่อยู่ (พิกเซลจอ) */
    heads: () => pops.filter((p) => !p.hit && p.ph !== 'down').map((p) => { const [x, y] = headAt(p); return { x: ox + x * u, y: oy + y * u, ph: p.ph, spot: p.spot.id }; }),
  };
}
