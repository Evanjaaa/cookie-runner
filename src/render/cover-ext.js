// src/render/cover-ext.js
// ─────────────────────────────────────────────────────────────
// ต่อฉากขึ้นบน-ลงล่าง บนจอสัดส่วนเตี้ย (iPad ทุกขนาด) — ไม่มีแถบม่วงว่างอีก
//
// บน iPad ผ้าใบกินเต็มเวที (main.js coverView) ฉาก 960×420 อยู่กลาง ส่วนสูงที่เกินคือ
// ctx.canvas.cover = { extTop, extBottom } (หน่วยฉาก) — ต้องมีอะไรวาดตรงนั้นทุกเฟรม
//
// ฉากในเกมมีหลายสิบแบบ (6 ด่าน + ทางเข้าด่าน + ฟ้าโบนัส + ห้อง + บ้านลูกเหมียว) จึงต่อแบบอัตโนมัติ:
//   1. สีของแถวขอบฉาก ย่อให้เบลอแนวนอนแล้วยืดเต็มพื้นที่ — ได้สีฟ้า/เพดาน/พื้น ตรงกับฉากทุกฉาก
//   2. แถวขอบจริงยืดต่อออกไปแล้วค่อย ๆ จางหาย — รอยต่อกับฉากเนียน ไม่เห็นเส้นตัด
//   3. ไล่มืดลงนิด ๆ เข้าหาขอบจอ — สายตาไปอยู่ที่ฉากเล่นจริงตรงกลาง (ไม่ใช่แถบทึบ)
// ทุกขั้นเป็น drawImage บนการ์ดจอ ไม่อ่านพิกเซลกลับ (ไม่หน่วง)
// หน้าแรกไม่ใช้ตัวนี้ — ฉากอาณาจักรวาดฟ้า/พื้นต่อเองได้จริง (drawKingdom extTop/extBottom)
// ─────────────────────────────────────────────────────────────

/**
 * ขอบบนจริงของจอ iPad ตอนวาดของแขวนในแถบที่ต่อ (0 = วาดปกติ) — เสา/เถา/โซ่ที่ห้อยจากขอบบนต้องลากต่อขึ้นไปถึงตรงนี้
 * ใช้ใน entities.js (เสาคาน) · props/kit.js (hanger) · banana-obstacles.js (เถา)
 */
export const HANG = { top: 0 };

const BLUR_W = 40;      // ความละเอียดแนวนอนของสีที่ต่อ (ยิ่งน้อยยิ่งเบลอ)
const SEAM = 46;        // ความสูง (หน่วยฉาก) ช่วงที่แถวขอบจริงค่อย ๆ จางเข้าสีเบลอ
let tiny = null;
/** ผ้าใบย่อทีละครึ่ง (ดู shrinkRows) — คีย์ = ขนาด "กว้างxสูง" */
const halves = new Map();

function ensureTiny() {
  if (!tiny) {
    tiny = document.createElement('canvas').getContext('2d');
    tiny.canvas.width = BLUR_W;
    tiny.canvas.height = 1;
  }
}

// ── ผ้าใบแถบรอยต่อ แยกทิศละผืน (บน −1 / ล่าง +1) ──
// เดิมใช้ผืนเดียวร่วมกัน: เฟรมหนึ่งถูกตั้งขนาดเป็น W×1 (ตอนเตรียม) แล้ว W×แถบบน แล้ว W×แถบล่าง
// การตั้งขนาดผ้าใบใหม่ = จองหน่วยความจำใหม่ทั้งผืนทุกครั้ง (วัดบน iPad ตอนวิ่ง: ~2 ครั้งต่อเฟรม)
// แยกผืนแล้วขนาดของแต่ละทิศคงที่ตลอด ไม่ต้องจองใหม่ · ขนาดตอนใช้เท่าเดิมทุกครั้ง + ค่าที่มีผลกับภาพตั้งใหม่ทุกรอบ
// (source-over → ล้าง → แปะ → destination-in → ทาไล่สี) ภาพจึงเหมือนเดิมทุกพิกเซล (tools/perf/parity.mjs)
const seams = new Map();
function seamFor(dir, w, h) {
  let s = seams.get(dir);
  if (!s) { s = document.createElement('canvas').getContext('2d'); seams.set(dir, s); }
  if (s.canvas.width !== w || s.canvas.height !== h) {
    s.canvas.width = w;
    s.canvas.height = h;
  }
  return s;
}

function halfCanvas(w, h) {
  const key = w + 'x' + h;
  let c = halves.get(key);
  if (!c) {
    if (halves.size > 24) halves.clear();   // ขนาดจอเปลี่ยนบ่อย (หมุนจอ) — ไม่สะสมของเก่า
    c = document.createElement('canvas').getContext('2d');
    c.canvas.width = w;
    c.canvas.height = h;
    halves.set(key, c);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'low';
  c.clearRect(0, 0, w, h);
  return c;
}

/**
 * เฉลี่ยสีของแถวขอบฉาก (W × rows จากผ้าใบหลัก) ลง tiny (BLUR_W × 1)
 *
 * ── ทำไมไม่ย่อครั้งเดียวด้วย imageSmoothingQuality 'high' แบบเดิม ──
 * 'high' ตอนย่อ = เบราว์เซอร์ต้องสร้างภาพย่อหลายระดับ (mipmap) ของ "ทั้งผ้าใบหลัก" ก่อน
 * ซึ่งการ์ดจอทำโดยก๊อปผ้าใบทั้งจอไปไว้อีกที่ทุกครั้ง (วัดใน Chrome: 2 ครั้ง/เฟรม ~19 มิลลิวินาที เฟรมตกครึ่งหนึ่ง)
 * ย่อทีละครึ่งด้วยการเกลี่ยธรรมดา ('low' ที่อัตรา 2:1 = เฉลี่ย 2×2 พิกเซลพอดี) ได้สีเฉลี่ยเท่ากัน ไม่ต้องก๊อปอะไร
 */
function shrinkRows(cv, sy, rows) {
  let src = cv, sx = 0, srcY = sy, w = cv.width, h = rows;
  while (w > BLUR_W * 2 || h > 1) {
    const nw = Math.max(BLUR_W, Math.ceil(w / 2)), nh = Math.max(1, Math.ceil(h / 2));
    const c = halfCanvas(nw, nh);
    c.drawImage(src, sx, srcY, w, h, 0, 0, nw, nh);
    src = c.canvas; sx = 0; srcY = 0; w = nw; h = nh;
  }
  tiny.setTransform(1, 0, 0, 1, 0, 0);
  tiny.imageSmoothingEnabled = true;
  tiny.imageSmoothingQuality = 'low';
  tiny.clearRect(0, 0, BLUR_W, 1);
  tiny.drawImage(src, sx, srcY, w, h, 0, 0, BLUR_W, 1);
}

/**
 * ระยะต่อบน-ล่างของเฟรมนี้ (หน่วยฉาก) — 0 ทั้งคู่ = จอปกติ ไม่ต้องทำอะไร
 */
export function coverExt(ctx) {
  const c = ctx.canvas.cover;
  return c ? { top: c.extTop || 0, bottom: c.extBottom || 0 } : { top: 0, bottom: 0 };
}

/**
 * ทาสี่เหลี่ยมคลุมทั้งจอจริง (รวมส่วนต่อ) ในพิกัดฉาก — ใช้แทน fillRect(0, 0, W, H) ของแสงวาบ/แฟลช
 */
export function fillFullView(ctx, W, H) {
  const e = coverExt(ctx);
  ctx.fillRect(0, -e.top, W, H + e.top + e.bottom);
}

// ── แถวขอบที่จดไว้ระหว่างวาดฉาก ──
// ยืดแถวขอบตอนวาดฉากเสร็จแล้ว ของที่พาดขอบพอดี (เสาแขวน หลุม) จะถูกยืดเป็นแถบเบลอไปด้วย
// โหมดวิ่งจึงจดแถวขอบบน "ก่อน" วาดของ และแถวขอบล่าง "ตอนพื้นยังไม่มีหลุม" แล้ววาดหลุมกับเสาต่อเองคมทั้งแท่ง
const ROWS = 6, edge = { top: null, bottom: null, pit: null, on: false, rowTop: 0, rowBottom: 0, holes: [], base: null };
function strip(key, w, h) {
  const c = edge[key] ||= document.createElement('canvas').getContext('2d');
  if (c.canvas.width !== w || c.canvas.height !== h) { c.canvas.width = w; c.canvas.height = h; }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.imageSmoothingEnabled = false;
  return c;
}
/** เริ่มเฟรมใหม่ (ก่อนสั่นจอ) — คืน false = จอปกติ ไม่ต้องจดอะไร */
export function beginEdges(ctx) {
  const e = coverExt(ctx); edge.on = false; edge.holes = []; edge.hasTop = edge.hasBottom = false; edge.useTop = edge.useBottom = null;
  if (e.top <= 0 && e.bottom <= 0) return false;
  const m = ctx.getTransform(); edge.base = [Math.round(m.f), Math.round(m.f + m.d * 420) - 1]; edge.on = true; return true;
}
/** จดแถวขอบบน / ล่าง ตามที่เห็นบนผ้าใบตอนนี้ (จอกำลังสั่นก็ยังเป็นแถวที่อยู่ในฉากจริง) */
export function markEdge(ctx, side) {
  if (!edge.on) return; const cv = ctx.canvas, m = ctx.getTransform();
  if (side === 'top') { edge.rowTop = Math.max(edge.base[0], Math.ceil(m.f)); strip('top', cv.width, ROWS).drawImage(cv, 0, -edge.rowTop); edge.hasTop = true; }
  else { edge.rowBottom = Math.min(edge.base[1], Math.floor(m.f + m.d * 420) - 1); strip('bottom', cv.width, ROWS).drawImage(cv, 0, ROWS - 1 - edge.rowBottom); edge.hasBottom = true; }
}
/** จดแถวล่างสุดของหลุม (หลังวาดพื้นจริง) · spans = [[x0, x1], …] หน่วยฉาก */
export function markPits(ctx, spans) {
  if (!edge.on || !edge.hasBottom) return; const cv = ctx.canvas, m = ctx.getTransform();
  strip('pit', cv.width, 1).drawImage(cv, 0, -edge.rowBottom);
  edge.holes = toPx(m, cv, spans);
}
const toPx = (m, cv, spans) => spans.map(([a, b]) => [Math.max(0, Math.round(m.a * a + m.e)), Math.min(cv.width, Math.round(m.a * b + m.e))]).filter(([a, b]) => b > a);
/**
 * ฉากที่มีของทับทีหลังทั้งผืน (อาคารทางเข้าด่าน สีของสกิล): ใช้แถวขอบจากภาพจริง แล้วสลับเฉพาะช่วงเสาแขวน (hang) กับหลุมเป็นแถวสะอาดที่จดไว้
 * tint = สีที่ย้อมทั้งฉากหลังจดแถวขอบ (ช่วงที่สลับต้องย้อมด้วย) · เรียกหลังวาดฉากเสร็จ ก่อน fillCoverExt
 */
export function mixEdges(ctx, hang = [], tint = '') {
  if (!edge.on) return; const cv = ctx.canvas, m = ctx.getTransform();
  const mix = (side, y0, spans) => {
    const c = strip('mix' + side, cv.width, ROWS); c.drawImage(cv, 0, -y0); c.globalCompositeOperation = 'source-over'; c.fillStyle = tint || '#000';
    for (const [a, b] of spans) { c.drawImage(edge[side].canvas, a, 0, b - a, ROWS, a, 0, b - a, ROWS); if (tint) c.fillRect(a, 0, b - a, ROWS); }
    return c.canvas;
  };
  if (edge.hasTop) edge.useTop = mix('top', edge.rowTop, toPx(m, cv, hang));
  if (edge.hasBottom) edge.useBottom = mix('bottom', edge.rowBottom - ROWS + 1, edge.holes);
  if (tint && edge.holes.length) { const p = edge.pit; p.globalCompositeOperation = 'source-over'; p.fillStyle = tint; p.fillRect(0, 0, cv.width, 1); }
}

function extendBand(ctx, cv, rowY, dir, len, dim, seamPx, src = null, holes = null) {
  // rowY = แถวขอบในพิกเซลจริง · dir = -1 ต่อขึ้นบน / +1 ต่อลงล่าง · len = ความสูงพิกเซลจริงที่ต้องเติม
  // src = แถวขอบที่จดไว้ (ROWS แถว ชิดแถวขอบ) แทนการอ่านจากผ้าใบหลัก · holes = ช่วงของหลุมที่ต้องต่อลงไปคมทั้งแท่ง
  const W = cv.width;
  const y0 = dir < 0 ? rowY - len : rowY + 1;
  // 1) สีเบลอเต็มพื้นที่ (เอา 6 แถวใกล้ขอบมาเฉลี่ย — ย่อทีละครึ่ง ดู shrinkRows)
  const sy = dir < 0 ? rowY : Math.max(0, rowY - 5);
  if (src) shrinkRows(src, 0, ROWS); else shrinkRows(cv, sy, 6);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tiny.canvas, 0, 0, BLUR_W, 1, 0, y0, W, len);
  // 2) แถวขอบจริงยืดออก แล้วจางลงตามระยะ (ไล่ความทึบด้วย destination-in)
  const sh = Math.min(len, seamPx);
  if (sh > 1) {
    const seam = seamFor(dir, W, Math.ceil(sh));
    seam.globalCompositeOperation = 'source-over';
    seam.clearRect(0, 0, W, seam.canvas.height);
    if (src) seam.drawImage(src, 0, dir < 0 ? 0 : ROWS - 1, W, 1, 0, 0, W, sh); else seam.drawImage(cv, 0, rowY, W, 1, 0, 0, W, sh);
    seam.globalCompositeOperation = 'destination-in';
    const g = seam.createLinearGradient(0, 0, 0, sh);
    // แถวที่อยู่ติดฉากทึบเต็ม แล้วจางออกไปทางขอบจอ
    if (dir < 0) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); }
    else { g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); }
    seam.fillStyle = g;
    seam.fillRect(0, 0, W, sh);
    ctx.drawImage(seam.canvas, 0, 0, W, sh, 0, dir < 0 ? rowY - sh : rowY + 1, W, sh);
  }
  if (holes) for (const [a, b] of holes) ctx.drawImage(edge.pit.canvas, a, 0, b - a, 1, a, y0, b - a, len);
  // 3) ไล่มืดเข้าหาขอบจอ
  if (dim > 0) {
    const g = ctx.createLinearGradient(0, dir < 0 ? rowY : rowY + 1, 0, dir < 0 ? rowY - len : rowY + 1 + len);
    g.addColorStop(0, 'rgba(10,4,20,0)');
    g.addColorStop(1, `rgba(10,4,20,${dim})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, W, len);
  }
}

/**
 * เติมส่วนต่อบน-ล่างของเฟรมนี้ — เรียกหลังวาดฉากเสร็จ ก่อน HUD/แสงฟุ้ง
 * @param opts.dimTop / opts.dimBottom ความมืดที่ขอบจอ (0..1)
 * @param opts.edges ใช้แถวขอบที่จดไว้ในเฟรมนี้ (beginEdges / markEdge / markPits / mixEdges) — ขอบไหนไม่ได้จด = อ่านจากผ้าใบเหมือนเดิม
 */
export function fillCoverExt(ctx, { dimTop = 0.12, dimBottom = 0.22, edges = false } = {}) {
  const e = coverExt(ctx);
  if (e.top <= 0 && e.bottom <= 0) return;
  const cv = ctx.canvas;
  const m = ctx.getTransform();
  const k = Math.hypot(m.a, m.b) || 1;
  const up = edges && edge.on && edge.hasTop, down = edges && edge.on && edge.hasBottom;
  const top = up ? edge.rowTop : Math.round(m.f);                      // แถวพิกเซลของขอบบนฉาก (y = 0)
  const bot = down ? edge.rowBottom : Math.round(m.f + m.d * 420) - 1;      // แถวพิกเซลของขอบล่างฉาก (y = 420)
  ensureTiny();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = 'none';
  if (top > 0) extendBand(ctx, cv, top, -1, top, dimTop, SEAM * k, up ? edge.useTop || edge.top.canvas : null);
  if (bot < cv.height - 1) extendBand(ctx, cv, bot, 1, cv.height - 1 - bot, dimBottom, SEAM * k, down ? edge.useBottom || edge.bottom.canvas : null, down ? edge.holes : null);
  ctx.restore();
}
