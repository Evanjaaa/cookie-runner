// src/town/kit-sprites.js — ลูกแมวในห้องเลี้ยง: แปลงท่าจาก drawChibi เป็นภาพเก็บไว้ในเครื่อง แล้วแปะซ้ำ (ผู้ใช้ 17 ธ.ค. 2026 "วาดสดแล้วแลค")
// ภาพสร้างจากตัววาดจริงตอนใช้ครั้งแรก ไม่มีไฟล์ให้โหลด — แก้ดีไซน์ใน chibi.js แล้วภาพเปลี่ยนตามเอง
// ท่าต่อเนื่อง (หายใจ เดิน กิน กระโดด) ปัดเป็นขั้นถี่ ๆ แล้วใช้ภาพซ้ำ · หันซ้าย/ขวา = ภาพเดียวกลับด้าน
// ท่าที่มีของวาดทับเฉพาะจังหวะ (opt.over — ฟองตอนอาบน้ำ · ตาก้นหอยตอนมึน) ยังวาดสด เพราะแต่ละเฟรมไม่ซ้ำกันเลย
import { drawChibi } from '../render/chibi.js';

const BW = 480, BH = 500, FY = 456, STEPS = 10, MAX_BYTES = 72e6;
const store = new Map();
let bytes = 0, budget = 2, frameAt = null;
export const kitSpriteStats = { made: 0, hit: 0, live: 0 };
/** เริ่มเฟรมใหม่ (สร้างภาพใหม่ได้ไม่เกิน 2 ภาพต่อเฟรม — ที่เหลือใช้ภาพก่อนหน้าไปก่อน ไม่กระตุกเป็นก้อน) */
export function kitFrame(tick) { if (tick !== frameAt) { frameAt = tick; budget = 2; } }

const r = (v, st) => Math.round(v / st) * st;
const mod = (a, n) => ((a % n) + n) % n;
const IDLE = 1260 - 320, YAWN0 = 930, MEOW0 = 480;   // จังหวะ act 'auto' (ตรงกับ AUTO_STEPS ใน chibi.js)
const meow = (p) => { const q = (a, b) => (p >= a && p < b ? Math.sin(((p - a) / (b - a)) * Math.PI) : 0); return Math.max(q(0, 34), q(44, 82) * 1.1); };

/** ท่าที่ขอ → ท่าที่ปัดขั้นแล้ว (จำนวนท่าที่ไม่ซ้ำมีจำกัด) */
function snap(o) {
  const t = o.t || 0, f = o.fx || {}; let act = o.act || 'idle', body = t, faceT = null, mouth = f.mouth;
  if (act === 'auto') {
    const p = mod(t, 1260), n = Math.floor(t / 1260);
    if (p >= YAWN0 && p < YAWN0 + 320) { act = 'yawn'; faceT = r(p - YAWN0, 8); body = n * IDLE + YAWN0; }   // หาว: ตัวหยุดจังหวะเดิมไว้ หาวจบแล้วต่อ
    else { act = 'idle'; if (p >= MEOW0 && p < MEOW0 + 170) mouth = mouth ?? meow(p - MEOW0); body = n * IDLE + (p >= YAWN0 ? p - 320 : p); }
  } else if (act === 'meow') { act = 'idle'; mouth = mouth ?? meow(mod(t, 170)); }
  const sleep = act === 'sleep', half = sleep ? 120 : 75, from = sleep ? 60 : 37.5, busy = !!(f.head || f.sy || f.tailRot);
  let open = f.open, ear = f.ear || 0;
  if (act === 'idle' && open == null) { const d = Math.abs(mod(t, 250) - 232); open = d < 3 ? 0 : d < 7 ? 0.5 : 1; const e = mod(t, 420); if (e < 18) ear += Math.sin((e / 18) * Math.PI) * 0.1; }
  let b, walk = null;
  if (o.walk4 != null) { walk = mod(Math.floor(mod(o.walkPhase ?? o.walk4 + 0.5, 4) * 4) + 0.5, 16) / 4; b = Math.abs(walk - 2) / 2; } else {
    const p = mod(body, half * 2) / half, n = busy ? 3 : mouth || (open != null && open < 1) ? 5 : STEPS - 1; b = Math.round((p < 1 ? p : 2 - p) * n) / n;
  }
  const fx = { ear: r(ear, 0.05) };
  if (open != null) fx.open = r(open, 0.5);
  if (mouth) fx.mouth = r(mouth, 0.2);
  if (f.sy) fx.sy = r(f.sy, 0.02); if (f.sx) fx.sx = r(f.sx, 0.02); if (f.tilt) fx.tilt = r(f.tilt, 0.02); if (f.tailRot) fx.tailRot = r(f.tailRot, 0.1);
  if (f.head) fx.head = { dx: r(f.head.dx || 0, 2), dy: r(f.head.dy || 0, 2), rot: r(f.head.rot || 0, 0.03) };
  if (f.gaze || f.puppy) { fx.gaze = { x: r((f.gaze?.x || 0) * (o.faceRight ? -1 : 1), 0.5), y: r(f.gaze?.y || 0, 0.5) }; fx.puppy = r(f.puppy || 0, 0.2); }
  const p = { view: o.view || 'front', look: o.look, t: from + b * half, act, fx };
  if (faceT != null) p.faceT = faceT;
  if (walk != null) { p.walk4 = Math.floor(walk); p.walkPhase = walk; }
  return p;
}
function render(key, px, fn) {
  const W = Math.ceil(BW * px), H = Math.ceil(BH * px), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.setTransform(px, 0, 0, px, (BW / 2) * px, FY * px); fn(g);
  const e = { cv, px, n: W * H * 4 }; store.set(key, e); bytes += e.n; kitSpriteStats.made++;
  for (const [k, v] of store) { if (bytes <= MAX_BYTES || k === key) break; store.delete(k); bytes -= v.n; v.cv.width = 0; }
  return e;
}
/** วาดลูกแมวแบบใช้ภาพซ้ำ — อาร์กิวเมนต์เดียวกับ drawChibi · mem = ที่จำภาพล่าสุดของตัวนี้ (k.spr) */
export function kitChibi(c, x, y, s, o, mem = {}) {
  const m = c.getTransform(), sc = Math.hypot(m.a, m.b), px = Math.round(s * sc * 200) / 200;
  if (o.over || o.under || !(px > 0.02) || (import.meta.env.DEV && window.__noKitSprite)) { kitSpriteStats.live++; drawChibi(c, x, y, s, o); return; }
  const p = snap(o), key = px + JSON.stringify(p); let e = store.get(key);
  if (e) { store.delete(key); store.set(key, e); kitSpriteStats.hit++; } else if (budget <= 0 && mem.e && mem.view === p.view && mem.look === o.look && mem.e.cv.width) e = mem.e;
  else { budget--; e = render(key, px, (g) => drawChibi(g, 0, 0, 1, p)); }
  mem.e = e; mem.view = p.view; mem.look = o.look;
  c.save(); c.translate(x, y); if (o.faceRight) c.scale(-1, 1);
  const w = (e.cv.width / e.px) * s, h = (e.cv.height / e.px) * s;
  let dx = -(BW / 2) * s, dy = -FY * s;
  if (!m.b && !m.c) {   // ไม่เอียง = วางตรงพิกเซล ภาพคมเท่าวาดสด
    const q = c.getTransform(), X = q.a * dx + q.e, Y = q.d * dy + q.f; dx += (Math.round(X) - X) / q.a; dy += (Math.round(Y) - Y) / q.d;
  }
  c.drawImage(e.cv, dx, dy, w, h); c.restore();
}
