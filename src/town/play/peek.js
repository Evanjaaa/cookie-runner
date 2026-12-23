// src/town/play/peek.js — มินิเกม "จ๊ะเอ๋เจ้าเหมียว" (Peek-a-Meow · ผู้ใช้ 18 ธ.ค. 2026)
// แบบตีตัวตุ่นแต่น่ารัก: น้องที่ลงเล่นผลัดกันโผล่จากที่ซ่อน 6 จุด แตะทันก่อนน้องหลบ = 10 คะแนน + หัวใจ + เสียงเหมียว
//   โผล่หูก่อน → โผล่หัวพร้อมอุ้งเท้าเกาะขอบ → (แตะโดน) หลับตายิ้ม → หลบกลับ · แตะไม่ทัน = ไม่ได้ไม่เสีย แต่คอมโบเริ่มใหม่
//   30 วินาที ยิ่งท้ายเกมยิ่งโผล่/หลบไว และโผล่พร้อมกันได้หลายจุด (สูงสุด 3)
//   ความถี่เท่ากันไม่ว่าลงเล่นกี่ตัว (ผู้ใช้ 18 ธ.ค. "เล่น 1 ตัวก็ให้ออกมารัว ๆ เหมือน 5 ตัว") — น้องน้อยกว่าจุดที่โผล่ = ตัวเดิมโผล่หลายจุดพร้อมกันได้
//   อึแมวหลอก (ผู้ใช้ 18 ธ.ค.): บางทีโผล่อึหน้าทะเล้นแทนน้อง ปลายเกลียวโผล่ก่อนเหมือนหูน้อง แตะโดน = หัก POOP_PEN คะแนน + คอมโบหาย · ปล่อยไว้ไม่เสียอะไร
// ไฟล์นี้ = กติกา + วาดลง canvas (ห้องเป็นภาพ DOM ข้างหลัง · ตัวเลข/ปุ่มบนจอ = index.js)
// ผังที่ซ่อนอยู่ peek-layout.js — เพิ่มที่ซ่อนใหม่ได้ที่นั่น
import { SPOTS, FIELD, ROOM, HOLE } from './peek-layout.js';
import { img } from './art.js';
import { catSprite, tickSprites, BOX_W, FOOT, PAD } from '../feed/cat-sprites.js';
import { CHIBI_LOOKS } from '../../render/chibi.js';

export const PEEK_TIME = 30, POOP_PEN = 10;
export const PEEK_ART = ['peek-room', ...SPOTS.map((s) => `peek-front-${s.id}`)];
const TAU = Math.PI * 2;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const easeOut = (k) => 1 - (1 - k) ** 3, outBack = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
// ตำแหน่งเท้าน้องใต้ขอบที่ซ่อน (หน่วยจิบิ × s): ซ่อน → โผล่หู → โผล่หัว
const HIDE = 450, EARS = 256, UP = 92;
const BACK = SPOTS.filter((s) => s.back), FRONT = SPOTS.filter((s) => !s.back), ORDER = [...BACK, ...FRONT];

/** ช่องที่น้องโผล่ให้เห็น: โพรง (ขยาย 5 ให้รอยตัดซ่อนใต้ขอบโพรงของภาพหน้า) หรือกรอบเหนือขอบปาก */
const HOLES = {};
function clipOf(g, s) {
  const k = s.clip; if (k.hole) { g.clip(HOLES[k.hole] ??= new Path2D(HOLE[k.hole](5))); return; }
  const [x0, y0, x1, y1] = k.rect; g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
}
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.95, -s * 1.05, 0, -s * 0.42); g.bezierCurveTo(s * 0.95, -s * 1.05, s * 1.5, -s * 0.1, 0, s * 0.9); g.closePath(); }

/**
 * cats: [{ id, name, look }] น้องที่ลงเล่น · on: { score(score, combo, pts, x, y), miss(), end({ score, hits, best, peeks }) }
 */
export function createPeek({ cv, sfx = () => {}, on = {} }) {
  const g = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, u = 1, ox = 0, oy = 0;
  let cats = [], pops = [], fx = [], T = 0, left = PEEK_TIME, running = false, over = false, next = 0.6, lastSpot = null;
  let score = 0, combo = 0, best = 0, hits = 0, peeks = 0, poops = 0, lastCat = null;

  function resize(w, h, d) {
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    u = Math.min(h / FIELD.h, w / FIELD.w); ox = (w - FIELD.w * u) / 2; oy = h - FIELD.h * u;
  }
  /** ภาพห้องข้างหลัง (DOM) วางตรงไหน: { x, y, w, h } หน่วยพิกเซลจอ */
  const roomBox = () => ({ x: ox - ROOM.fx * u, y: oy - ROOM.fy * u, w: ROOM.w * u, h: ROOM.h * u });
  const toField = (x, y) => [(x - ox) / u, (y - oy) / u];

  function reset(list) {
    cats = list.slice(); pops = []; fx = []; T = 0; left = PEEK_TIME; running = false; over = false; next = 0.5; lastSpot = null; lastCat = null;
    score = combo = best = hits = peeks = poops = 0;
  }
  const level = () => clamp(1 - left / PEEK_TIME, 0, 1);
  /** poop = โผล่อึหลอกแทนน้อง */
  function spawn(poop = false) {
    const k = level(), busy = new Set(pops.map((p) => p.spot.id));
    const free = SPOTS.filter((s) => !busy.has(s.id) && s.id !== lastSpot);
    if (!free.length || (!poop && !cats.length)) return false;
    const spot = free[(Math.random() * free.length) | 0];
    lastSpot = spot.id;
    const base = { spot, ph: 'ears', t: 0, rise: 0, ears: lerp(0.5, 0.2, k) * rnd(0.85, 1.15), up: lerp(1.3, 0.62, k) * rnd(0.9, 1.15), hit: false, wig: rnd(0, TAU), look: rnd(-0.4, 0.4), mem: {} };
    if (poop) { pops.push({ ...base, kind: 'poop', up: base.up * 1.1 }); sfx('plop'); return true; }
    // ตัวที่ยังไม่โผล่ก่อน (ไม่ซ้ำตัวล่าสุดถ้าเลือกได้) · ลงเล่นตัวเดียว/ทุกตัวโผล่อยู่แล้ว = ตัวเดิมโผล่อีกจุดได้
    const out = new Set(pops.filter((p) => p.cat).map((p) => p.cat.id)), idle = cats.filter((c) => !out.has(c.id));
    let pool = idle.length ? idle : cats; if (pool.length > 1) pool = pool.filter((c) => c.id !== lastCat);
    const cat = pool[(Math.random() * pool.length) | 0];
    lastCat = cat.id; peeks++;
    pops.push({ ...base, kind: 'cat', cat });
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
    const k = level(), cap = k < 0.18 ? 1 : k < 0.55 ? 2 : 3, live = (p) => !p.hit && p.ph !== 'down';
    // อึหลอกไม่กินโควตาน้อง (โผล่แทรกระหว่างจังหวะ) · ทีละก้อน · เริ่มหลังเกมเดินไปสักพัก
    const poopOut = pops.some((p) => p.kind === 'poop' && live(p));
    if (next <= 0 && T > 3 && !poopOut && Math.random() < lerp(0.16, 0.28, k) && spawn(true)) next = lerp(0.5, 0.25, k) * rnd(0.8, 1.2);
    else if (next <= 0 && pops.filter((p) => p.kind === 'cat' && live(p)).length < cap) { spawn(); next = lerp(1.05, 0.42, k) * rnd(0.8, 1.2); }
    else if (next <= 0) next = 0.1;
  }
  function stepPop(p, dt) {
    p.t += dt;
    if (p.ph === 'ears') { p.rise = easeOut(clamp(p.t / 0.22, 0, 1)) * 0.3; if (p.t >= p.ears) { p.ph = 'rise'; p.t = 0; sfx('pop'); } }
    else if (p.ph === 'rise') { p.rise = 0.3 + 0.7 * outBack(clamp(p.t / 0.2, 0, 1), 1.3); if (p.t >= 0.2) { p.ph = 'up'; p.t = 0; p.rise = 1; } }
    else if (p.ph === 'up') { if (p.t >= p.up) { p.ph = 'down'; p.t = 0; if (running && p.kind === 'cat') miss(p); } }
    else if (p.ph === 'happy') { p.rise = 1; if (p.t >= 0.5) { p.ph = 'down'; p.t = 0; } }
    else if (p.ph === 'yuck') { p.rise = 1; if (p.t >= 0.6) { p.ph = 'down'; p.t = 0; } }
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
    on.end?.({ score, hits, best, peeks, poops });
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
    if (hitP.kind === 'poop') { yuck(hitP); return false; }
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
  /** แตะโดนอึหลอก: หักคะแนน (ไม่ต่ำกว่า 0) คอมโบหาย ควันเหม็นฟุ้ง */
  function yuck(p) {
    p.hit = true; p.ph = 'yuck'; p.t = 0; p.rise = Math.max(p.rise, 0.62); poops++;
    const pen = Math.min(score, POOP_PEN); score -= pen; combo = 0;
    const [hx, hy] = headAt(p), s = p.spot.s;
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.5 + rnd(-0.15, 0.15), v = rnd(110, 200); fx.push({ k: 'puff', x: hx + rnd(-50, 50), y: hy - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: 0, life: rnd(0.8, 1.1), s: rnd(30, 44) }); }
    for (let i = 0; i < 4; i++) fx.push({ k: 'fly', x: hx, y: hy - 60 * s, t: 0, life: 1.1, a: rnd(0, TAU), r: rnd(70, 130), w: rnd(5, 8) * (i % 2 ? 1 : -1) });
    fx.push({ k: 'pts', x: hx, y: hy - 190 * s - 20, vy: -60, t: 0, life: 1, txt: `-${POOP_PEN}`, bad: true, big: true });
    sfx('poop');
    on.score?.(score, combo, -POOP_PEN, ox + hx * u, oy + hy * u);
  }
  const headAt = (p) => { const s = p.spot.s; return [p.spot.x, footY(p) - 200 * s]; };
  const footY = (p) => p.spot.lip + lerp(HIDE, p.rise <= 0.3 ? lerp(HIDE, EARS, p.rise / 0.3) : lerp(EARS, UP, (p.rise - 0.3) / 0.7), 1) * p.spot.s;

  // ═══════════════ วาด ═══════════════
  function drawCat(p) {
    const s = p.spot.s, px = s * u * dpr, fy = footY(p), happy = p.ph === 'happy' || (p.hit && p.ph === 'down');
    const e = catSprite(p.mem, { look: p.cat.look, t: T * 60, tb: T * 60 + p.wig * 40, px, open: happy ? 0 : undefined, mouth: happy ? 0.85 : p.ph === 'ears' ? 0 : 0.18, ear: happy ? 0.12 * Math.sin(p.t * 30) : p.ph === 'ears' ? 0.06 * Math.sin(T * 14 + p.wig) : 0, gaze: happy ? null : { x: p.look, y: 0.2 } });
    if (!e) return;
    const k = 1 / dpr, wob = happy ? Math.sin(p.t * 24) * 0.05 * (1 - p.t / 0.5) : 0;
    g.save(); clipOf(g, p.spot);
    g.translate(p.spot.x, fy); g.rotate(wob); g.scale(1 / (u * dpr), 1 / (u * dpr));
    g.drawImage(e.cv, -(PAD + BOX_W / 2) * px, -(PAD + FOOT) * px);
    g.restore();
  }
  /** อึแมวเกลียวหน้าทะเล้น · จุดตั้ง = เส้นเท้าเดียวกับน้อง (ฐานอึอยู่สูงกว่าเท้า 96 ให้หน้าพ้นขอบที่ซ่อนตอนขึ้นสุด)
   *  รูปทรง: 3 ชั้นซ้อนสอบขึ้น เหลื่อมซ้าย-ขวานิด ๆ ให้ดูเป็นเกลียวเดียว + ปลายงอนหมุน · แสงจากซ้ายบน เงาพับใต้ชั้น แสงขอบขวา (ไม่มีเส้นขอบ) */
  const POOP_TIERS = [[0, -62, 296, 116], [8, -146, 226, 100], [-6, -218, 154, 82]];
  function pillow(cx, cy, w, h) {   // ชั้นอึ: บนโค้งมน ล่างแบนกว่า
    const a = w / 2, b = h / 2;
    g.beginPath(); g.moveTo(cx - a, cy + b * 0.08);
    g.bezierCurveTo(cx - a, cy - b * 1.15, cx - a * 0.42, cy - b, cx, cy - b);
    g.bezierCurveTo(cx + a * 0.42, cy - b, cx + a, cy - b * 1.15, cx + a, cy + b * 0.08);
    g.bezierCurveTo(cx + a, cy + b * 0.86, cx + a * 0.5, cy + b, cx, cy + b);
    g.bezierCurveTo(cx - a * 0.5, cy + b, cx - a, cy + b * 0.86, cx - a, cy + b * 0.08); g.closePath();
  }
  function drawPoop(p) {
    const s = p.spot.s, fy = footY(p), hitNow = p.ph === 'yuck' || (p.hit && p.ph === 'down');
    const sq = hitNow ? Math.sin(Math.min(1, p.t / 0.6) * Math.PI * 3) * 0.12 * (1 - Math.min(1, p.t / 0.6)) : Math.sin(T * 7 + p.wig) * 0.025;
    g.save(); clipOf(g, p.spot);
    g.translate(p.spot.x, fy - (96 - 110 * Math.abs(p.spot.tilt || 0)) * s); g.scale(s * (1 + sq), s * (1 - sq));
    if (!hitNow) g.rotate(Math.sin(T * 3.2 + p.wig) * 0.05);
    // เงาตกพื้น
    let r = g.createRadialGradient(0, -4, 10, 0, -4, 160); r.addColorStop(0, 'rgba(70,30,50,.3)'); r.addColorStop(1, 'rgba(70,30,50,0)');
    g.fillStyle = r; g.save(); g.scale(1, 0.16); g.beginPath(); g.arc(0, -25, 160, 0, TAU); g.restore(); g.fill();
    POOP_TIERS.forEach(([cx, cy, w, h], i) => {
      pillow(cx, cy, w, h);
      const gr = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gr.addColorStop(0, '#E4AE7C'); gr.addColorStop(0.42, '#C68858'); gr.addColorStop(1, '#8E5434');
      g.fillStyle = gr; g.fill();
      g.save(); g.clip();
      // แสงสะท้อนอุ่นขอบขวา + เงาข้างซ้ายล่าง ให้ชั้นกลม
      r = g.createRadialGradient(cx + w * 0.52, cy + h * 0.1, 4, cx + w * 0.52, cy + h * 0.1, w * 0.36); r.addColorStop(0, 'rgba(255,214,170,.55)'); r.addColorStop(1, 'rgba(255,214,170,0)'); g.fillStyle = r; g.fillRect(cx - w, cy - h, w * 2, h * 2);
      r = g.createRadialGradient(cx - w * 0.5, cy + h * 0.5, 4, cx - w * 0.5, cy + h * 0.5, w * 0.4); r.addColorStop(0, 'rgba(110,52,30,.35)'); r.addColorStop(1, 'rgba(110,52,30,0)'); g.fillStyle = r; g.fillRect(cx - w, cy - h, w * 2, h * 2);
      // เงาพับจากชั้นบนทับลงมา
      if (i < 2) { const [ux, uy, uw, uh] = POOP_TIERS[i + 1]; r = g.createRadialGradient(ux, uy + uh * 0.5, 0, ux, uy + uh * 0.5, uw * 0.62); r.addColorStop(0, 'rgba(96,44,24,.5)'); r.addColorStop(0.6, 'rgba(96,44,24,.2)'); r.addColorStop(1, 'rgba(96,44,24,0)'); g.fillStyle = r; g.save(); g.translate(ux, uy + uh * 0.5); g.scale(1, 0.34); g.beginPath(); g.arc(0, 0, uw * 0.62, 0, TAU); g.restore(); g.fill(); }
      g.restore();
      // ไฮไลต์มันวาวซ้ายบน (อยู่ในรูปเสมอ)
      g.fillStyle = 'rgba(255,246,232,.62)'; g.beginPath(); g.ellipse(cx - w * 0.24, cy - h * 0.26, w * 0.15, h * 0.1, -0.22, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(cx - w * 0.08, cy - h * 0.32, Math.max(3, h * 0.045), 0, TAU); g.fill();
    });
    // ปลายเกลียวงอน (โผล่ก่อน เหมือนหูน้อง)
    g.beginPath(); g.moveTo(-60, -246); g.bezierCurveTo(-58, -286, -14, -292, 0, -322); g.bezierCurveTo(4, -332, 18, -338, 30, -330);
    g.bezierCurveTo(22, -326, 18, -316, 24, -300); g.bezierCurveTo(32, -284, 52, -272, 50, -246); g.closePath();
    let gr = g.createLinearGradient(-40, -336, 30, -240); gr.addColorStop(0, '#E8B585'); gr.addColorStop(0.55, '#C98B5B'); gr.addColorStop(1, '#9C603C'); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(255,246,232,.6)'; g.beginPath(); g.ellipse(-20, -282, 13, 6.5, -0.75, 0, TAU); g.fill();
    // หน้าทะเล้นบนชั้นล่าง
    const ey = -82;
    if (hitNow) { g.strokeStyle = '#3B2230'; g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'; for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(sg * (56 + 13), ey - 14); g.lineTo(sg * (56 - 11), ey); g.lineTo(sg * (56 + 13), ey + 14); g.stroke(); } }
    else for (const sg of [-1, 1]) {
      const ex = sg * 54;
      gr = g.createLinearGradient(0, ey - 24, 0, ey + 24); gr.addColorStop(0, '#2A1626'); gr.addColorStop(1, '#5A3446'); g.fillStyle = gr;
      g.beginPath(); g.ellipse(ex, ey, 19, 24, 0, 0, TAU); g.fill();
      g.fillStyle = '#FFF'; g.beginPath(); g.ellipse(ex - 6, ey - 9, 7.5, 8.5, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(ex + 7, ey + 9, 3.4, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(255,120,150,.5)'; for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(sg * 100, ey + 28, 20, 11, 0, 0, TAU); g.fill(); }
    const my = ey + 24;
    if (hitNow) { g.fillStyle = '#4A2230'; g.beginPath(); g.ellipse(0, my + 12, 16, 13, 0, 0, TAU); g.fill(); }
    else {
      g.fillStyle = '#4A2230'; g.beginPath(); g.moveTo(-24, my); g.quadraticCurveTo(0, my + 4, 24, my); g.quadraticCurveTo(20, my + 32, 0, my + 32); g.quadraticCurveTo(-20, my + 32, -24, my); g.fill();
      g.save(); g.clip(); g.fillStyle = '#FF8FA8'; g.beginPath(); g.ellipse(6, my + 30, 15, 12, 0, 0, TAU); g.fill(); g.restore();
    }
    // กลิ่นลอย + แมลงวันวนหัว
    if (p.rise > 0.5) {
      const a = clamp((p.rise - 0.5) / 0.5, 0, 1);
      g.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 70 + (i === 1 ? 6 : 0), ph = (T * 0.8 + i * 0.37) % 1, y0 = -318 - ph * 80 + (i === 1 ? -24 : 0), al = a * Math.sin(ph * Math.PI);
        g.beginPath(); for (let j = 0; j <= 14; j++) { const yy = y0 - j * 6, xx = x + Math.sin(j * 0.42 + T * 4 + i) * 11; j ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
        g.strokeStyle = `rgba(255,255,255,${0.5 * al})`; g.lineWidth = 13; g.stroke();
        g.strokeStyle = `rgba(140,196,92,${0.85 * al})`; g.lineWidth = 7; g.stroke();
      }
      const fa = T * 4.2 + p.wig, fx0 = Math.cos(fa) * 132, fy0 = -286 + Math.sin(fa * 1.3) * 42, flap = Math.sin(T * 70) * 0.35;
      g.globalAlpha = a; g.save(); g.translate(fx0, fy0);
      for (const sg of [-1, 1]) { g.save(); g.rotate(sg * (0.5 + flap)); g.fillStyle = 'rgba(214,236,255,.82)'; g.beginPath(); g.ellipse(sg * 9, -10, 11, 6, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
      g.fillStyle = '#3B2D3A'; g.beginPath(); g.ellipse(0, 0, 10, 8.5, 0, 0, TAU); g.fill();
      g.fillStyle = '#FFF'; g.beginPath(); g.arc(-3.5, -2.5, 2.6, 0, TAU); g.fill(); g.beginPath(); g.arc(4, -2.5, 2.6, 0, TAU); g.fill();
      g.restore(); g.globalAlpha = 1;
    }
    g.restore();
  }
  function drawPaws(p) {
    if (p.kind === 'poop' || p.ph === 'ears' || p.rise < 0.32) return;
    const s = p.spot.s, look = CHIBI_LOOKS[p.cat.look] || CHIBI_LOOKS.soft, k = clamp((p.rise - 0.3) / 0.7, 0, 1), y = p.spot.lip - 4 * s, z = outBack(Math.min(1, k * 1.25), 1.2);   // อุ้งเท้าโตขึ้นตรงขอบที่เกาะ (เดิมเลื่อนจากข้างล่างแล้วถูกตัดก้นแบน)
    const fur = look.cream || look.fur, rim = look.rim || 'rgba(200,150,140,1)';
    g.save(); if (p.spot.tilt) { g.translate(p.spot.x, p.spot.lip); g.rotate(p.spot.tilt); g.translate(-p.spot.x, -p.spot.lip); }
    for (const sg of [-1, 1]) {
      const x = p.spot.x + sg * 60 * s;
      g.save(); g.translate(x, y); g.rotate(sg * -0.12); g.scale(z, z);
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
      else if (f.k === 'puff') { g.save(); g.globalAlpha = 0.55 * (1 - k); g.fillStyle = '#B5D98A'; const s = f.s * (0.6 + k * 0.8); g.beginPath(); g.arc(f.x, f.y, s, 0, TAU); g.arc(f.x + s * 0.7, f.y + s * 0.2, s * 0.7, 0, TAU); g.arc(f.x - s * 0.7, f.y + s * 0.25, s * 0.65, 0, TAU); g.fill(); g.restore(); }
      else if (f.k === 'fly') { const a = f.a + f.t * f.w, x = f.x + Math.cos(a) * f.r * (1 + k), y = f.y + Math.sin(a * 1.4) * f.r * 0.5 - k * 60; g.save(); g.globalAlpha = 1 - k * k; g.fillStyle = 'rgba(255,255,255,.8)'; for (const sg of [-1, 1]) { g.beginPath(); g.ellipse(x + sg * 6, y - 7 + Math.sin(f.t * 70) * 2, 7, 4, sg * 0.5, 0, TAU); g.fill(); } g.fillStyle = '#3B2D3A'; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.restore(); }
      else if (f.k === 'pts') { g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; const s = outBack(Math.min(1, k * 5)); g.translate(f.x, f.y); g.scale(s, s); g.font = `700 ${f.big ? 54 : 46}px Mali, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#FFFFFF'; g.strokeText(f.txt, 0, 0); g.fillStyle = f.bad ? '#8A5332' : f.big ? '#FF5C96' : '#9246BC'; g.fillText(f.txt, 0, 0); g.restore(); }
      else if (f.k === 'ring') { g.save(); g.globalAlpha = 0.6 * (1 - k); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.beginPath(); g.arc(f.x, f.y, 16 + k * 40, 0, TAU); g.stroke(); g.restore(); }
    }
  }
  function draw() {
    tickSprites();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr); g.imageSmoothingQuality = 'high';
    for (const s of ORDER) {
      const list = pops.filter((p) => p.spot === s && p.rise > 0.001); if (!list.length) continue;
      for (const p of list) p.kind === 'poop' ? drawPoop(p) : drawCat(p);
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
    /** ทดสอบ: บังคับให้อึหลอกโผล่ตอนนี้ */
    poopNow: () => spawn(true),
    /** ทดสอบ: จุดกลางหัวน้องที่โผล่อยู่ (พิกเซลจอ) */
    heads: (poop = false) => pops.filter((p) => !p.hit && p.ph !== 'down' && (p.kind === 'poop') === poop).map((p) => { const [x, y] = headAt(p); return { x: ox + x * u, y: oy + y * u, ph: p.ph, spot: p.spot.id }; }),
  };
}
