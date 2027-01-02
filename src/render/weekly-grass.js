// src/render/weekly-grass.js
// ─────────────────────────────────────────────────────────────
// กอหญ้าแถวหน้าของพื้นด่านผจญภัย: บังเท้าน้องนิด ๆ ให้ดูเหมือนวิ่งลุยหญ้าจริง (ผู้ใช้ 1 ม.ค. 2027)
//   น้องวิ่งผ่าน → กอลู่ไปข้างหน้าแล้วเด้งกลับเอง · ลงพื้นจากกระโดด → แหวกออกสองข้าง มีใบปลิว · ไม่มีใครแตะก็ไหวตามลม
//   ภาพ = <ด่าน>-tuft.webp (tools/weekly-bg/ground.js paintTufts) · เป็นภาพล้วน ไม่แตะฟิสิกส์ ไม่แตะกล่องชน
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, PLAYER_X } from '../config.js';
import { VW } from './lens.js';
import { drawHazards, drawObstacles } from './entities.js';
import { PASS } from './outline-pass.js';
import { TUFT } from './weekly-ground.js';

/** STEP = ห่างกันกอละกี่หน่วย · N = จำนวนช่องที่จำการไหว (ต้องมากกว่าที่เห็นในจอ) · STIFF / DAMP = สปริงของใบ · NEAR = กอที่บังหน้าน้องกว้างข้างละเท่าไร */
const STEP = 13, N = 256, STIFF = 0.052, DAMP = 0.1, NEAR = 84, { n, w, h, root, Q } = TUFT;
const hash = (v) => { const s = Math.sin(v * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class GrassRow {
  constructor() { this.id = new Int32Array(N).fill(-1e9); this.b = new Float32Array(N); this.v = new Float32Array(N); this.low = new Float32Array(N); this.bits = []; this.tick = null; this.air = false; this.run = 0; }
  /** ตำแหน่งโลกของกอที่ i */
  at(i) { return (i + 0.5 + (hash(i) - 0.5) * 0.7) * STEP; }
  slot(i) { const k = i & (N - 1); if (this.id[k] !== i) { this.id[k] = i; this.b[k] = this.v[k] = this.low[k] = 0; } return k; }
  /** cat = { x, foot, speed } พิกัดโลกของน้อง (foot = เท้าแตะพื้นอยู่ · speed ติดลบ = วิ่งถอยหลัง กอลู่ไปทางซ้าย) หรือ null ถ้าน้องไม่ได้วิ่งบนพื้น */
  step(dt, camera, cat) {
    const i0 = Math.floor((camera - 30) / STEP), i1 = Math.ceil((camera + VW + 30) / STEP), foot = !!cat?.foot, back = foot && cat.speed < 0, run = foot ? Math.abs(cat.speed) : 0, mid = back ? 33 : 7, land = foot && this.air; this.air = !!cat && !foot;
    for (let i = i0; i <= i1; i++) {
      const k = this.slot(i); let b = this.b[k], v = this.v[k]; if (!foot && Math.abs(b) < 0.002 && Math.abs(v) < 0.002) continue;
      if (foot) { const d = this.at(i) - cat.x; if (land && Math.abs(d) < 70) v += Math.sign(d || 1) * 0.34 * (1 - Math.abs(d) / 70); if (Math.abs(d - mid) < 27 && run > 0.3) v += ((back ? -1.15 : 1.15) * (1 - Math.abs(d - mid) / 34) - b) * 0.34 * dt; }
      v += (-STIFF * b - DAMP * v) * dt; b = clamp(b + v * dt, -1.2, 1.2); this.b[k] = b; this.v[k] = v;
    }
    if (run > 0.3) { this.run -= run * dt; if (this.run < 0) { this.run = 60 + Math.random() * 60; this.leaf(cat.x + (back ? 46 : -6), cat.speed); } if (land) for (let i = 0; i < 6; i++) this.leaf(cat.x + (Math.random() - 0.5) * 30, cat.speed, 1.35); }
    for (let i = this.bits.length - 1; i >= 0; i--) { const p = this.bits[i]; p.t += dt; if (p.t > p.life) { this.bits.splice(i, 1); continue; } p.vy += 0.085 * dt; p.vx *= 0.975 ** dt; p.x += (p.vx + Math.sin(p.t * 0.2 + p.s) * 0.4) * dt; p.y += p.vy * dt; p.a += p.va * dt; }
  }
  leaf(x, speed, k = 1) { if (this.bits.length < 20) this.bits.push({ x, y: (this.top ? this.top(x) ?? GROUND_Y : GROUND_Y) - 2, vx: speed * 0.45 + (Math.random() - 0.5) * 2.4 * k, vy: -(1.3 + Math.random() * 1.2) * k, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, t: 0, life: 34 + Math.random() * 16, s: Math.random() * 6 }); }
  /**
   * วาดทั้งแถวต่อจากพื้น (ก่อนปลาและสิ่งกีดขวาง ของพวกนั้นจึงเห็นเต็มตัว) แล้ว front() วาดเฉพาะกอรอบตัวน้องซ้ำอีกชั้นหลังวาดน้อง
   * top(x โลก) = ความสูงผิวของแถวที่อยู่บนเนิน (ไม่มีเนินตรงนั้น = null) ไม่ส่ง = แถวบนพื้นปกติ
   * im = ภาพกอหญ้าของด่าน · pits = หลุม · gap = [ซ้าย, ขวา] ช่วงจอที่เป็นผืนน้ำของมินิเกม · shift = ลายพื้นเลื่อนจากกล้องเท่าไร
   */
  draw(ctx, im, { camera, tick, cat, pits, gap = null, shift = 0, top = null }) {
    this.top = top && ((x) => top(x - shift));
    if (this.tick === null || tick < this.tick) this.tick = tick;
    const dt = Math.min(3, tick - this.tick), cam = camera + shift; this.tick = tick; cat = cat && { ...cat, x: cat.x + shift }; if (dt > 0) this.step(dt, cam, cat);
    this.now = im && { im, cam, cat, dt, gap, holes: pits.filter((p) => p.x + p.w > camera - 40 && p.x < camera + VW + 40).map((p) => [p.x - camera - 9, p.x - camera + p.w + 9]) };
    if (im) for (let i = Math.floor((cam - 30) / STEP), i1 = Math.ceil((cam + VW + 30) / STEP); i <= i1; i++) this.one(ctx, i, 1);
  }
  /**
   * กอหน้าตัวน้อง ค่อย ๆ จางออกไปสองข้าง + ใบที่ปลิว · hush = [[ซ้าย, ขวา], …] ช่วงจอที่มีวงเตือนบนพื้น กอตรงนั้นหมอบลงไม่ให้บัง
   * stand = สิ่งกีดขวางที่ตั้งอยู่ในหญ้า (standing) ตรงนั้นไม่มีกอหน้าตัวน้อง ใช้หญ้าเตี้ยของ nest() แทน สิ่งกีดขวางจึงไม่โดนบัง
   */
  front(ctx, hush = [], stand = []) {
    const N0 = this.now; if (!N0) return; const { im, cam, cat, dt } = N0;
    const solid = stand.flatMap((o) => o.feet.map(([l, r]) => [o.x + l, o.x + r]));
    if (cat) for (let i = Math.floor((cat.x - NEAR) / STEP), i1 = Math.ceil((cat.x + NEAR) / STEP); i <= i1; i++) {
      const x = this.at(i) - cam, k = this.slot(i), a = clamp((NEAR - Math.abs(this.at(i) - cat.x)) / 34, 0, 1) * (cat.near ?? 1); this.low[k] += ((hush.some(([l, r]) => x > l && x < r) ? 1 : 0) - this.low[k]) * Math.min(1, 0.25 * dt); let open = 1; for (const [l, r] of solid) open = Math.min(open, clamp((Math.max(l - x, x - r) - 16) / 18, 0, 1)); const show = a * open * (1 - 0.85 * this.low[k]); if (show > 0.02) this.one(ctx, i, show);
    }
    for (const p of this.bits) { const f = Math.cos(p.t * 0.28 + p.s); ctx.save(); ctx.globalAlpha *= Math.min(1, (p.life - p.t) / 10); ctx.translate(p.x - cam, p.y); ctx.rotate(p.a); ctx.scale(Math.abs(f) < 0.2 ? 0.2 : f, 1); ctx.drawImage(im, n * w * Q, 0, w * Q, h * Q, -w * 0.4, -h * 0.4, w * 0.8, h * 0.8); ctx.restore(); }
  }
  /** เงานุ่มใต้โคนสิ่งกีดขวาง วาดก่อนตัวมัน */
  shade(ctx, stand) {
    for (const o of stand) for (const [l, r] of o.feet) { const w = r - l + 34, im = SHADE(); ctx.globalAlpha = o.a; ctx.drawImage(im, o.x + l - 17, GROUND_Y - 6, w, 19); } ctx.globalAlpha = 1;
  }
  /** หญ้าเตี้ยแซมตามรอยที่สิ่งกีดขวางแตะพื้น วาดหลังตัวมัน: กลบแค่เส้นขอบล่าง ให้ดูตั้งอยู่ในหญ้า ไม่ใช่แปะทับ (ผู้ใช้ 2 ม.ค. 2027) */
  nest(ctx, stand) {
    const im = this.now?.im; if (!im) return;
    for (const o of stand) { const cv = nestOf(o, im), lean = Math.sin(this.tick * 0.045 - (o.x + this.now.cam) * 0.035) * 0.06; ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(o.x - EDGE, GROUND_Y); ctx.transform(1, 0, -lean, 1, 0, 0); ctx.drawImage(cv, 0, -NEST.up, cv.width / Q, cv.height / Q); ctx.restore(); }
  }
  /** กอเดียว · a = ความทึบ */
  one(ctx, i, a) {
    const { im, cam, gap, holes } = this.now, wx = this.at(i), x = wx - cam; if (gap && x > gap[0] - 12 && x < gap[1] + 12) return; const y = this.top ? this.top(wx) : GROUND_Y; if (y === null) return; for (const [l, r] of holes) if (x > l && x < r) return;
    const b = this.b[this.slot(i)], t = this.tick, lean = b * 0.85 + Math.sin(t * 0.045 - wx * 0.035) * 0.07 + Math.sin(t * 0.1 + i * 1.9) * 0.025, s = 0.98 + 0.36 * hash(i * 3.3), c = Math.floor(hash(i * 5.7) * n) % n;
    ctx.save(); if (a < 1) ctx.globalAlpha *= a; ctx.translate(x, y + 7 + 3 * hash(i * 7.9)); ctx.transform(hash(i * 2.1) < 0.5 ? -s : s, 0, -lean * s, s * (1 - 0.34 * Math.min(1, Math.abs(b))), 0, 0); ctx.drawImage(im, c * w * Q, 0, w * Q, h * Q, -w / 2, -root, w, h); ctx.restore();
  }
}

// ─────────────────────────────────────────────────────────────
// สิ่งกีดขวางที่ตั้งอยู่ในหญ้า: หารอยที่แตะพื้นจากภาพจริงของมัน (ชิ้นใหม่ได้เอง ไม่ต้องกรอกตำแหน่งเสา/โคน) ของที่แขวนลอยไม่มีรอย
// ─────────────────────────────────────────────────────────────
const EDGE = 40, NEST = { up: 26, low: 26 }, FEET = new Map(), NESTS = new Map();
let shadeIm = null;
const SHADE = () => { if (!shadeIm) { shadeIm = document.createElement('canvas'); shadeIm.width = 128; shadeIm.height = 32; const c = shadeIm.getContext('2d'); c.scale(1, 0.25); const g = c.createRadialGradient(64, 64, 20, 64, 64, 64); for (const [k, v] of [[0, 0.5], [0.45, 0.4], [0.75, 0.16], [1, 0]]) g.addColorStop(k, `rgba(32,38,20,${v})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } return shadeIm; };
/** ช่วง [ซ้าย, ขวา] ที่ภาพแตะพื้น เทียบขอบซ้ายของชิ้น (ตรวจครั้งเดียวต่อชนิด) */
function feetOf(key, w, paint) {
  let out = FEET.get(key); if (out) return out; out = []; const cv = document.createElement('canvas'); cv.width = Math.ceil(w) + EDGE * 2; cv.height = 9; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(EDGE, 6 - GROUND_Y);
  const was = PASS.shade; PASS.shade = true; try { paint(c); } finally { PASS.shade = was; }
  const d = c.getImageData(0, 0, cv.width, 9).data; let from = -1, last = -99;
  for (let x = 0; x <= cv.width; x++) { let on = false; if (x < cv.width) for (let y = 0; y < 9 && !on; y++) on = d[(y * cv.width + x) * 4 + 3] > 120; if (on) { if (from < 0) from = x; last = x; } else if (from >= 0 && (x - last > 9 || x === cv.width)) { if (last - from > 4) out.push([from - EDGE, last + 1 - EDGE]); from = -1; } }
  FEET.set(key, out); return out;
}
/** แถบหญ้าเตี้ยของชิ้นหนึ่ง (วาดเก็บไว้ครั้งเดียว) · หัวท้ายสูงกว่ากลาง เอนออกข้าง ชิ้นเตี้ยได้หญ้าเตี้ยลงอีก */
function nestOf({ key, feet, w, h: tall }, im) {
  let it = NESTS.get(key); if (it?.im === im) return it.cv;
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), k = clamp(tall / 40, 0.62, 1); cv.width = Math.ceil((w + EDGE * 2) * Q); cv.height = (NEST.up + NEST.low) * Q; c.scale(Q, Q); c.translate(EDGE, NEST.up); let id = w + tall * 3;
  for (const [l, r] of feet) for (const [y, gap, s0] of [[8, 6.5, 0.62], [12.5, 8, 0.66], [17, 9, 0.68]]) {
    const a = l - 7, b = r + 7, m = Math.max(2, Math.round((b - a) / gap));
    for (let i = 0; i <= m; i++) { const u = i / m, x = a + u * (b - a) + (hash(++id) - 0.5) * 5, out = clamp(1 - Math.min(x - a, b - x) / 14, 0, 1), s = (s0 + 0.16 * hash(id * 1.7) + (hash(id * 5.3) > 0.8 ? 0.2 : 0) + 0.24 * out) * (1 + (k - 1) * 0.6), cell = [0, 3, 7, 2][Math.floor(hash(id * 2.3) * 4)]; c.save(); c.translate(x, y + 1.6 * hash(id * 3.1)); c.transform(hash(id * 4.7) < 0.5 ? -s : s, 0, (u < 0.5 ? 0.34 : -0.34) * out * -s, s, 0, 0); c.drawImage(im, cell * TUFT.w * Q, 0, TUFT.w * Q, h * Q, -TUFT.w / 2, -root, TUFT.w, h); c.restore(); }
  }
  // ชายล่างจางหายเข้ากับใบหญ้าเดิมของพื้น ไม่ให้เห็นเป็นแถบ
  const g = c.createLinearGradient(0, 11, 0, 23); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(-EDGE, 11, w + EDGE * 2, NEST.low);
  NESTS.set(key, { im, cv }); return cv;
}
/** สิ่งกีดขวางบนจอเฟรมนี้ที่แตะพื้น → [{ x บนจอ, feet, … }] ส่งให้ shade / nest / front */
export function standing(camera, theme, pal, obstacles, hazards) {
  const out = [], add = (o, kind, paint) => { const x = o.x - camera, w = o.w || 0; if (o.smashed || x > VW + EDGE || x + w < -EDGE) return; const key = `${o.theme || theme}|${kind}|${w}x${o.h}`, feet = feetOf(key, w, paint); if (feet.length) out.push({ key, x, w, h: o.h || 20, feet, a: o.rise ? clamp(o.rise[1], 0, 1) : 1 }); };
  for (const o of obstacles) add(o, o.art || o.kind, (c) => drawObstacles(c, [{ ...o, x: 0, rise: null }], 0, theme));
  for (const o of hazards) if (o.kind === 'geyser') add(o, o.kind, (c) => drawHazards(c, [{ ...o, x: 0, k: 0, bubble: 0 }], 0, 0, pal));
  return out;
}
/** น้องของเกมตอนนี้ในพิกัดโลก (ไม่นับตอนยืนบนแท่นหรืออยู่กลางอากาศ) */
export const grassCat = (p, camera, speed) => ({ x: camera + PLAYER_X + p.ox, foot: p.onGround && Math.abs(p.y - GROUND_Y) < 3, speed });
