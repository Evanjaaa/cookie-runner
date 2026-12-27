// src/render/banana-grove.js
// ─────────────────────────────────────────────────────────────
// 🍌 ทุ่งกล้วยแห่งความสุข — ฉากด่าน 1 ของผจญภัยรายสัปดาห์ (ภาพแบบจากผู้ใช้ 28 ธ.ค. 2026)
// ด่านเดียวมีสามช่วง ไล่ตามระยะวิ่งจริง:
//   A ทุ่งกล้วยแสนสุข 0–35 %       โล่ง ต้นห่าง รั้ว บ้านหลังคาฟาง บ่อบัว สะพาน
//   B สวนกล้วยอุดมสมบูรณ์ 35–75 %  ต้นถี่ หลายทรง ตะกร้า/ลังเก็บเกี่ยว ทางเดินดิน ลำธาร แดดลอดใบ
//   C ลานต้นกล้วยปริศนา 75–100 %   ต้นล้อมรอบ กลางลานเปิดโล่ง (ที่ของมินิเกม) มีละอองทอง
//
// ── ชั้นความลึก ──
//   ฟ้า เมฆ หุบเขา ~.1 (ภาพระบาย banana-vale.js) · ทุ่งหลัง+แถวกลาง+ของเด่น .46 · ทุ่งหน้า+ต้นใหญ่ .74 · พื้น 1
// ทุ่งหน้าอยู่หลังตัวน้องพอดี ตั้งใจให้ลายเบา — สิ่งกีดขวาง ของกิน ตัวน้อง เด่นออกมาเสมอ
// ของแต่งฉากทุกชิ้นยืนอยู่หลังทุ่ง ไม่มีชิ้นไหนวางเสมอเส้นพื้น จึงไม่มีทางอ่านเป็นสิ่งกีดขวาง
//
// ── วางเป็นชิ้น ไม่ใช่ภาพยาวผืนเดียว ──
// ด่านจริงยาวเกือบสามหมื่นพิกเซล ภาพผืนเดียวกินหน่วยความจำหลายสิบ MB
// จึงวาดแต่ละชิ้นเก็บครั้งเดียว แล้ววางตามบัญชีตำแหน่ง (คำนวณครั้งเดียวต่อความยาวด่าน) วาดเฉพาะที่อยู่ในจอ
//
// ใช้ที่: BACKDROPS.banana / GROUND_ART.banana (background.js) · ความยาวด่านส่งมาทาง span = { end, clearAt }
// ─────────────────────────────────────────────────────────────
import { VIEW, GROUND_Y } from '../config.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { MARKS, drawVale, drawMeadow, drawBush, drawTree, drawMark, loadVale } from './banana-vale.js';

const { W, H } = VIEW;
const G = GROUND_Y;
const FIELD_Y = G - 74;          // ขอบหลังของทุ่ง = ปลายลำแสง
const STAND = G - 55;            // แถวกลางยืนหลังสันทุ่งหน้า — ปลายหญ้าบังโคนทุกชิ้น ไม่มีชิ้นไหนลอยหรือตัดเป็นเส้นตรง
const NEAR_Y = G - 24;           // โคนต้นใหญ่ อยู่บนทุ่ง ไม่แตะเส้นพื้น
const D = { mid: 0.46, near: 0.74 };
// ขนาดใหญ่สุดของต้นใหญ่แต่ละทรง: ยอดใบ (รวมตอนไหวลม) ต้องต่ำกว่าขอบบนของฉาก
// iPad ต่อฟ้าขึ้นไปจากแถวบนสุด (cover-ext.js) — ใบที่ชนขอบจะถูกยืดเป็นเส้นเขียวยาวขึ้นไป
const TALL = [0.9, 0.92, 1.06];
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };

export const BANANA_SPAN = { end: 28000, clearAt: 0.84 };
export const ZONES = { b: 0.35, c: 0.75 };

// ─────────────────────────────────────────────────────────────
// แคชชิ้นภาพ
// ─────────────────────────────────────────────────────────────
const sprite = spriteStore(2);
// ─────────────────────────────────────────────────────────────
// บัญชีตำแหน่ง — คำนวณครั้งเดียวต่อความยาวด่าน
// f = สัดส่วนของด่านตอนที่ของชิ้นนั้นอยู่กลางจอ → รู้ว่าอยู่ช่วงไหน
// ─────────────────────────────────────────────────────────────
let plan = null;
function planFor(span) {
  const end = span?.end || BANANA_SPAN.end, clearAt = span?.clearAt || BANANA_SPAN.clearAt;
  if (plan && plan.end === end && plan.clearAt === clearAt) return plan;
  const camClear = end * clearAt;
  /** ระยะห่างจากกลางลานโล่งบนจอ ตอนกล้องหยุดที่ลาน (พิกเซลจอ) */
  const fromClear = (u, d) => u - camClear * d - W / 2;
  const row = (d, step, make) => {
    const out = [], stop = end * d + W + 400;
    let u = -260;
    for (let i = 0; u < stop; i++) {
      const f = (u - W * 0.35) / (end * d);
      const it = make(i, f, u, fromClear(u, d));
      if (it) out.push(...[].concat(it));
      u += step(f, i, fromClear(u, d)) * (0.78 + hash(i * 1.9 + d * 10) * 0.44);
    }
    return out;
  };
  // ความแน่นของต้นไม้: A ห่าง · B ค่อย ๆ ถี่ภายในราวหนึ่งจอ · C ถี่
  const dense = (f) => ease((f - ZONES.b + 0.03) / 0.07);

  // ของเด่นแถวกลาง — วางตามสัดส่วนของด่าน (f ที่ของอยู่กลางจอ)
  const spot = (f, key, w, extra = {}) => ({ u: f * end * D.mid + W * 0.45, key, w, ...extra });
  const PATH_W = 440;
  const marks = [
    spot(0.018, 'fence', 176), spot(0.112, 'pond', MARKS.pond.w), spot(0.205, 'fence', 176), spot(0.285, 'pool', 450),
    spot(0.395, 'harvest0', 210), spot(0.475, 'path', PATH_W), spot(0.55, 'harvest1', 210), spot(0.63, 'stream', PATH_W), spot(0.705, 'harvest0', 210),
  ];
  const blocked = (u, half) => marks.some((m) => Math.abs(m.u - u) < m.w / 2 + half);

  const skirts = [];   // กอหญ้าปิดโคนต้นแถวกลาง — ทุกต้นงอกจากกอหญ้า ไม่มีโคนลอย
  const mid = row(D.mid, (f, i, k) => (Math.abs(k) < 560 ? 104 : 330 - 150 * dense(f)), (i, f, u, k) => {
    const r = Math.abs(k);
    if (r < 285) return null;
    if (blocked(u, dense(f) > 0.5 ? 8 : 60)) return null;
    const s = r < 620 ? 0.74 + ((r - 285) / 335) * 0.34 : 0.9 + hash(i * 8.3) * 0.26;
    skirts.push({ u: u + (hash(i * 4.4) - 0.5) * 12, key: 'bush' + (hash(i * 5.5) < 0.6 ? 3 : 1), s: 0.62 + hash(i * 1.1) * 0.24, flip: i % 2 === 1 });
    return { u, key: 'mid' + Math.floor(hash(i * 6.7 + 1) * 4), s, flip: r < 620 ? k > 0 : hash(i * 2.9) < 0.5 };
  });
  const midBush = row(D.mid, (f, i, k) => (Math.abs(k) < 285 ? 60 : 300 - 90 * dense(f)), (i, f, u, k) => {
    if (Math.abs(k) < 210 || blocked(u, 40)) return null;
    return { u, key: 'bush' + Math.floor(hash(i * 3.7 + 5) * 4), s: 0.62 + hash(i * 1.3) * 0.3, flip: i % 2 === 0 };
  });

  midBush.push(...skirts); midBush.sort((a, b) => a.u - b.u);
  // ต้นใหญ่: A นาน ๆ ต้น · B ถี่ขึ้น · ลาน = ซ้ายขวาเป็นกรอบ ไม่มีต้นบังกลาง
  const near = row(D.near, (f) => 1500 - 620 * dense(f), (i, f, u, k) => {
    if (Math.abs(k) < 1050 || f < 0.012) return null;
    for (const m of marks) {
      const camM = (m.u - W / 2) / D.mid, x = u - camM * D.near;
      if (Math.abs(x - W / 2) < m.w * 0.42 + 150) return null;
    }
    return { u, key: 'near' + (i % 3), s: TALL[i % 3] * (0.92 + hash(i * 4.9) * 0.08), flip: hash(i * 9.1) < 0.4 };
  });
  const cx = camClear * D.near + W / 2;
  near.push({ u: cx - 452, key: 'near1', s: TALL[1], flip: true }, { u: cx + 456, key: 'near0', s: TALL[0] });
  near.push({ u: 24, key: 'near1', s: TALL[1] });
  // กอหญ้าแถวหน้า เติมทุ่งช่วงที่ไม่มีต้นใหญ่ — เตี้ยกว่าตัวน้อง และไม่ขึ้นบังของเด่นกับลานมินิเกม
  near.push(...row(D.near, (f) => 760 - 200 * dense(f), (i, f, u, k) => {
    if (Math.abs(k) < 430 || near.some((t) => Math.abs(t.u - u) < 230)) return null;
    for (const m of marks) if (Math.abs(u - (m.u - W / 2) / D.mid * D.near - W / 2) < m.w * 0.36 + 90) return null;
    return { u, key: 'bush' + [1, 3][i % 2], s: 1.02 + hash(i * 2.3) * 0.2, flip: i % 2 === 0 };
  }));
  near.sort((a, b) => a.u - b.u);

  const houseU = 0.112 * end * D.mid + W * 0.45 - 158;
  plan = { end, clearAt, camClear, marks, mid, midBush, near, houseU };
  return plan;
}

/** กองหญ้าที่ล้อมของเด่นแต่ละชิ้น [ห่างจากกลาง, สูงจากโคน, ทรง, ขนาด, กลับข้าง] · back = หลังชิ้น · front = หน้าชิ้น */
const AROUND = {
  pond: { back: [[-182, 24, 1, 0.8], [-104, 26, 3, 0.7], [182, 24, 0, 0.76, 1]], front: [[-292, 0, 2, 0.78], [296, 0, 2, 0.8, 1]] },
  pool: { back: [[-56, 14, 3, 0.8], [8, 16, 1, 0.72], [66, 14, 3, 0.84, 1]], front: [[-152, 0, 1, 0.9], [154, 0, 1, 0.94, 1]] },
  path: { back: [], front: [[-140, 0, 0, 0.94], [142, 0, 0, 0.96, 1]] },
  stream: { back: [], front: [[-142, 0, 2, 0.8], [140, 0, 0, 0.94, 1]] },
};
function drawMarks(ctx, marks, shift, y, tick) {
  for (const m of marks) {
    const x = m.u - shift, A = AROUND[m.key]; if (x < -560 || x > W + 560) continue;
    for (const [dx, up, i, s, flip] of A?.back || []) drawBush(ctx, i, x + dx, y - up, s, flip);
    placeRow(ctx, [m], shift, y, tick);
    for (const [dx, up, i, s, flip] of A?.front || []) drawBush(ctx, i, x + dx, y - up, s, flip);
  }
}

/** วางทั้งแถว เฉพาะชิ้นที่อยู่ในจอ — ฐานของภาพอยู่ที่ y */
function placeRow(ctx, items, shift, y, tick = 0) {
  for (const it of items) {
    const x = it.u - shift;
    if (x < -340 || x > W + 340) continue;
    if (it.key.startsWith('bush')) { drawBush(ctx, +it.key[4], x, y, it.s, it.flip); continue; }
    if (it.key.startsWith('mid') || it.key.startsWith('near')) {   // ต้นกล้วยไหวตามลม จังหวะไม่พร้อมกัน
      const near = it.key[0] === 'n', a = Math.sin(tick * 0.021 + it.u * 0.013) + 0.4 * Math.sin(tick * 0.047 + it.u * 0.03);
      drawTree(ctx, near ? 'near' : 'mid', +it.key.at(-1), x, y, it.s, it.flip, a * (near ? 0.011 : 0.014)); continue;
    }
    drawMark(ctx, it.key, x, y, tick);
  }
}

// ── ละอองกับลำแสง ──
function shaftSprite() {
  return sprite('shaft', 520, FIELD_Y + 40, (c, w, h) => {
    for (const [x0, a, x1, b, o] of [[30, 26, 150, 78, 0.34], [120, 18, 280, 54, 0.26], [206, 30, 400, 88, 0.3]]) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(255,253,214,${o})`); g.addColorStop(0.7, `rgba(255,253,214,${o * 0.5})`); g.addColorStop(1, 'rgba(255,253,214,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + a, 0); c.lineTo(x1 + b, h); c.lineTo(x1, h); c.closePath(); c.fill();
    }
  }, 1);
}
function moteSprite() {
  return sprite('mote', 16, 16, (c, w) => {
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(255,253,220,1)'); g.addColorStop(0.3, 'rgba(255,238,140,.75)'); g.addColorStop(1, 'rgba(255,230,120,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, w);
  });
}
function drawAir(ctx, cam, tick, f) {
  const inB = ease((f - ZONES.b) / 0.06) * (1 - ease((f - ZONES.c) / 0.06));
  const inC = ease((f - ZONES.c + 0.02) / 0.06);
  if (inB > 0.01) {
    ctx.save();
    for (let i = 0; i < 2; i++) {
      ctx.globalAlpha = inB * (0.62 + 0.18 * Math.sin(tick * 0.012 + i * 2.1));
      ctx.drawImage(shaftSprite(), wrap(i * 760 - cam * 0.12, W + 560) - 540, 0, 520, FIELD_Y + 40);
    }
    ctx.restore();
  }
  const n = Math.round(6 + 12 * inC);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const x = wrap(hash(i * 3.9) * (W + 60) - cam * (0.5 + hash(i) * 0.2) + Math.sin(tick * 0.014 + i) * 18, W + 60) - 30;
    const y = 96 + hash(i * 6.1) * 170 + Math.sin(tick * 0.02 + i * 1.7) * 10;
    const s = 4 + hash(i * 2.2) * 5 + inC * 2;
    ctx.globalAlpha = (0.35 + 0.35 * Math.sin(tick * 0.05 + i * 2.6)) * (0.5 + 0.5 * inC) + 0.12;
    ctx.drawImage(moteSprite(), x - s, y - s, s * 2, s * 2);
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────
/**
 * ฉากหลังทั้งผืน
 * @param span { end, clearAt } ความยาวด่านจริง + จุดลานมินิเกม (สัดส่วน) — ไม่ส่งมา = ค่ากลางของฉาก
 */
export function drawBananaBackdrop(ctx, cam, tick, span) {
  const P = planFor(span), ms = cam * D.mid;
  drawVale(ctx, cam, tick, P.end);
  drawMeadow(ctx, 'back', ms);
  const hx = P.houseU - ms;
  drawMark(ctx, 'house', hx, STAND - 26);
  placeRow(ctx, P.mid, ms, STAND, tick);
  drawMarks(ctx, P.marks, ms, STAND, tick);
  placeRow(ctx, P.midBush, ms, STAND);

  drawAir(ctx, cam, tick, clamp01((cam + W * 0.35) / P.end));
  drawMeadow(ctx, 'front', cam * D.near);
  placeRow(ctx, P.near, cam * D.near, NEAR_Y, tick);
}

/** เตรียมทุกชิ้นก่อนออกวิ่ง (ภาพหุบเขาโหลดต่อเบื้องหลัง) */
export function warmBananaArt() {
  loadVale(); shaftSprite(); moteSprite();
  groundTile();
}

// ─────────────────────────────────────────────────────────────
// พื้นที่วิ่ง: หญ้าขอบหยักมนทับดินส้ม มีกรวดรูปไข่
// ─────────────────────────────────────────────────────────────
const GT = 960;
function groundTile() {
  return sprite('ground', GT, H - G, (c, w, h) => {
    let g = c.createLinearGradient(0, 14, 0, h);
    g.addColorStop(0, '#C9662F'); g.addColorStop(0.2, '#DF8347'); g.addColorStop(0.6, '#D87840'); g.addColorStop(1, '#C5632F');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    const seam = (x, r, fn) => { fn(x); if (x - r < 0) fn(x + w); if (x + r > w) fn(x - w); };
    for (let i = 0; i < 24; i++) {
      const x = (i + 0.2 + hash(i * 3.7) * 0.6) * (w / 24), r = 5 + hash(i * 2.9) * 11;
      const y = Math.min(42 + ((i * 37) % 52) + hash(i) * 5, h - 4 - r * 0.75);   // ไม่แตะแถวล่างสุด (iPad ต่อดินลงไปจากแถวนั้น)
      seam(x, 24, (px) => {
        c.fillStyle = 'rgba(148,64,26,.75)'; c.beginPath(); c.ellipse(px + 0.6, y + r * 0.16, r * 1.04, r * 0.55, 0.04, 0, TAU); c.fill();
        const pg = c.createLinearGradient(0, y - r * 0.5, 0, y + r * 0.5); pg.addColorStop(0, '#F9BE82'); pg.addColorStop(1, '#EC9A59');
        c.fillStyle = pg; c.beginPath(); c.ellipse(px, y, r, r * 0.5, 0.04, 0, TAU); c.fill();
        c.fillStyle = 'rgba(255,226,178,.8)'; c.beginPath(); c.ellipse(px - r * 0.24, y - r * 0.2, r * 0.42, r * 0.12, -0.1, 0, TAU); c.fill();
      });
    }
    // หยักหญ้า — กว้างไม่เท่ากัน ผลรวมเท่าความกว้างแผ่นพอดี
    const ws = []; let sum = 0;
    for (let i = 0; i < 30; i++) { const v = 22 + hash(i * 6.1) * 22; ws.push(v); sum += v; }
    const scallop = (dy) => {
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 15 + dy);
      let x = 0; for (let i = 0; i < ws.length; i++) { const v = (ws[i] / sum) * w, d = 9 + hash(i * 2.2) * 6; c.bezierCurveTo(x + v * 0.08, 15 + d + dy, x + v * 0.92, 15 + d + dy, x + v, 15 + dy); x += v; }
      c.lineTo(w, 0); c.closePath();
    };
    scallop(6.5); c.fillStyle = 'rgba(126,52,20,.5)'; c.fill();
    scallop(2.6); c.fillStyle = '#4C9A1E'; c.fill();
    g = c.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, '#BDEA3E'); g.addColorStop(0.4, '#9EDA2F'); g.addColorStop(1, '#77C024');
    scallop(0); c.fillStyle = g; c.fill();
    c.save(); scallop(0); c.clip();
    c.fillStyle = 'rgba(214,246,110,.75)';
    for (let i = 0; i < 17; i++) { const x = (i + hash(i * 8.8) * 0.8) * (w / 17); seam(x, 13, (px) => { c.beginPath(); c.ellipse(px, 9 + hash(i) * 5, 6 + hash(i * 3) * 6, 2.2, 0, 0, TAU); c.fill(); }); }
    c.fillStyle = '#E6F97A'; c.fillRect(0, 0, w, 4);
    c.restore();
  });
}
export function drawBananaGround(ctx, s, e, camera) {
  const img = groundTile();
  ctx.save();
  ctx.beginPath(); ctx.rect(s, G, e - s, H - G); ctx.clip();
  for (let x = s - wrap(s + camera, GT); x < e; x += GT) ctx.drawImage(img, x, G, GT + 0.6, H - G);
  ctx.restore();
}
