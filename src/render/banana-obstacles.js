// src/render/banana-obstacles.js
// ─────────────────────────────────────────────────────────────
// 🍌 สิ่งกีดขวางกับพื้นเหยียบของอาณาจักรกล้วย (ธีม 'banana')
//   ตอไม้เล็ก = หนาม · ลังกล้วย = กล่องลัง · คานแขวนเครือกล้วย = คานเตี้ย
//   ชิ้นประจำด่าน (obstacles.js ชุด bananaField): เปลือกกล้วย · ตอไม้ใหญ่
//   เนินหญ้า · แท่นลอย (ก้อนดินมีหญ้า)
//
// ขนาดกล่องชนเท่าทุกด่านเป๊ะ ที่นี่เปลี่ยนแค่ภาพ และวาดให้เต็มกล่อง
// ของในฉากหลังใช้สีนุ่มจมหมอก (banana-kit MID) ชุดนี้ใช้สีสด ขอบน้ำตาลเข้ม (NEAR) — แยกออกจากกันด้วยตาทันที
// ภาพนิ่งทุกชิ้นวาดเก็บครั้งเดียวที่ความละเอียด 3 เท่า แล้วแปะ
// ─────────────────────────────────────────────────────────────
import { LEVEL } from '../config.js';
import { NEAR, TAU, hash, spriteStore, curve, ribbon, banana, bunch, blade } from './banana-kit.js';

const sprite = spriteStore(3);
const PAD = 8;
const EDGE = '#7A3E14';
const WOOD = { hi: '#FFD596', top: '#F2AE5E', mid: '#DE8F42', low: '#B96A2B', dark: '#8E4C1C' };
const P = { ...NEAR, ow: 1.7, trunkEdge: EDGE, fruitEdge: '#8A4A0C' };

/** แปะภาพที่วาดไว้ ให้กล่องชนตรงมุมซ้ายบน (x, y) */
function stamp(ctx, key, x, y, w, h, paint, pad = PAD) {
  const img = sprite(key, w + pad * 2, h + pad * 2, (c) => { c.translate(pad, pad); paint(c, w, h); });
  ctx.drawImage(img, x - pad, y - pad, w + pad * 2, h + pad * 2);
}
function shape(c, path, fill, edge = EDGE, lw = 2.4) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  path(); c.strokeStyle = edge; c.lineWidth = lw; c.stroke();
  c.fillStyle = fill; c.fill();
}
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); return g; };
const hg = (c, x0, x1, ...cols) => { const g = c.createLinearGradient(x0, 0, x1, 0); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); return g; };

// ── ตอไม้ ──
function paintStump(c, w, h, big) {
  const top = big ? 9 : 6.5, rx = w * (big ? 0.33 : 0.36), cx = w / 2;
  const body = () => {
    c.beginPath(); c.moveTo(cx - rx, top);
    c.bezierCurveTo(cx - rx + 1, h * 0.55, cx - rx - 1, h * 0.76, 1, h - 1.4);
    if (big) { c.quadraticCurveTo(w * 0.16, h + 0.6, w * 0.27, h - 3); c.quadraticCurveTo(w * 0.36, h + 0.8, w * 0.48, h - 0.6); c.quadraticCurveTo(w * 0.6, h + 0.8, w * 0.7, h - 3); c.quadraticCurveTo(w * 0.84, h + 0.6, w - 1, h - 1.4); }
    else { c.quadraticCurveTo(w * 0.28, h + 0.4, w * 0.4, h - 2.4); c.quadraticCurveTo(w * 0.62, h + 0.6, w - 1, h - 1.4); }
    c.bezierCurveTo(cx + rx + 1, h * 0.76, cx + rx - 1, h * 0.55, cx + rx, top); c.closePath();
  };
  shape(c, body, hg(c, cx - rx - 4, cx + rx + 6, '#E79A54', '#D9853F', '#A9602A'));
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(255,214,150,.6)'; c.beginPath(); c.moveTo(cx - rx + 2, top + 2); c.quadraticCurveTo(cx - rx + 3, h * 0.6, 5, h - 3); c.lineTo(9, h - 3); c.quadraticCurveTo(cx - rx + 7, h * 0.6, cx - rx + 6, top + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(126,62,22,.55)'; c.lineWidth = 1.5;
  for (const [u, a, b] of big ? [[-0.42, 0.34, 0.8], [-0.12, 0.4, 0.7], [0.2, 0.32, 0.86], [0.55, 0.42, 0.74]] : [[-0.3, 0.38, 0.76], [0.28, 0.34, 0.84]]) { c.beginPath(); c.moveTo(cx + rx * u, h * a); c.quadraticCurveTo(cx + rx * u * 1.05, h * (a + b) / 2, cx + rx * u * 1.36, h * b); c.stroke(); }
  c.fillStyle = 'rgba(94,42,14,.25)'; c.fillRect(0, h - 5, w, 5);
  c.restore();
  // หน้าตัดเห็นวงปี
  const ring = () => { c.beginPath(); c.ellipse(cx, top, rx + 1, top - 1, 0, 0, TAU); };
  shape(c, ring, vg(c, 0, top * 2, '#FFEBBE', '#FBD08C'));
  c.strokeStyle = 'rgba(206,132,62,.85)'; c.lineWidth = 1.2;
  for (const k of [0.68, 0.36]) { c.beginPath(); c.ellipse(cx + 0.6, top + 0.3, rx * k, (top - 1) * k, 0, 0, TAU); c.stroke(); }
}
export function bananaSpike(ctx, x, y, w, h) {
  stamp(ctx, `stump${w}x${h}`, x, y, w, h, (c) => {
    paintStump(c, w, h, false);
    blade(c, w - 3, h, 34, 13, 4.2, P); blade(c, w - 5, h, -4, 15, 4.4, P);
  });
}

// ── ลังกล้วย ──
function crateBody(c, y, w, h, seed) {
  const plank = (px, py, pw, ph, v) => {
    const r = () => { c.beginPath(); c.roundRect(px, py, pw, ph, 2.4); };
    shape(c, r, v ? hg(c, px, px + pw, WOOD.top, WOOD.mid) : vg(c, py, py + ph, WOOD.top, WOOD.mid), EDGE, 2);
    c.save(); r(); c.clip(); c.fillStyle = 'rgba(255,226,170,.85)';
    if (v) c.fillRect(px + 1, py, 1.8, ph); else c.fillRect(px, py + 1, pw, 1.7);
    c.strokeStyle = 'rgba(140,76,28,.4)'; c.lineWidth = 1;
    if (!v) { const gx = px + 9 + hash(seed + py) * (pw - 26); c.beginPath(); c.moveTo(gx, py + ph * 0.62); c.quadraticCurveTo(gx + 6, py + ph * 0.42, gx + 13, py + ph * 0.64); c.stroke(); }
    c.restore();
  };
  shape(c, () => { c.beginPath(); c.roundRect(1, y + 1, w - 2, h - 2, 3); }, WOOD.dark);
  const n = h > 36 ? 3 : 2, gap = 2, ph = (h - 4 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) plank(3, y + 2 + i * (ph + gap), w - 6, ph, false);
  plank(1.2, y + 1, 7.4, h - 2, true); plank(w - 8.6, y + 1, 7.4, h - 2, true);
  c.fillStyle = '#6E3710'; for (const bx of [4.9, w - 4.9]) for (const by of [y + 6, y + h - 6]) { c.beginPath(); c.arc(bx, by, 1.3, 0, TAU); c.fill(); }
}
export function bananaCrate(ctx, x, y, w, h, rows = 1) {
  stamp(ctx, `crate${w}x${h}r${rows}`, x, y, w, h, (c) => {
    const rh = h / rows, fruit = 13;
    // กล้วยล้นปากลังใบบนสุด — ยอดกล้วยพอดีขอบบนกล่องชน
    c.save(); c.translate(w / 2, 1.5);
    const B = { ...P, ow: 1.4 };
    banana(c, -5, 3, -14, 5, -17, 16, 9.5, B); banana(c, 7, 2, 16, 5, 17, 16, 9.5, B);
    banana(c, -3, 1.5, -7, 8, -5, 18, 10, B); banana(c, 5, 1, 9, 8, 6, 18, 10, B); banana(c, 1, 1, 2, 8, 0.6, 18, 10, B);
    c.beginPath(); c.roundRect(-5, -1.6, 12, 5.4, 2.4); c.strokeStyle = P.fruitEdge; c.lineWidth = 2; c.stroke(); c.fillStyle = P.cap; c.fill();
    c.restore();
    for (let r = 0; r < rows; r++) crateBody(c, r === 0 ? fruit : r * rh, w, r === 0 ? rh - fruit : rh, r * 7 + 3);
  });
}

// ── คานไม้แขวนเครือกล้วย — หมอบลอด ──
export function bananaBar(ctx, x, y, w, h) {
  // เถาวัลย์แขวนจากขอบจอ (ชิ้นที่ปลิวอยู่ส่ง y = 0 เข้ามา เถาจึงหายเอง)
  if (y > 0) {
    ctx.save(); ctx.lineCap = 'round';
    for (const [px, s] of [[x + 20, 1], [x + w - 20, -1]]) {
      const path = () => { ctx.beginPath(); ctx.moveTo(px + s * 3, -4); ctx.bezierCurveTo(px - s * 5, y * 0.3, px + s * 6, y * 0.64, px, y + 8); };
      path(); ctx.strokeStyle = '#4F7F1E'; ctx.lineWidth = 6.4; ctx.stroke();
      path(); ctx.strokeStyle = '#8CC63A'; ctx.lineWidth = 3.6; ctx.stroke();
      for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, ly = y * t; const lx = px + Math.sin(t * 5 + s) * 2.4; blade(ctx, lx, ly, (i % 2 ? 1 : -1) * 98, 14, 4.6, { ...P, ow: 1.2 }); }
    }
    ctx.restore();
  }
  stamp(ctx, `bar${w}x${h}`, x, y, w, h, (c) => {
    // เครือกล้วยใต้คาน ปลายล่างพอดีท้องกล่องชน
    const s = (h - 15) / 56;
    for (const [bx, k, f] of [[w * 0.2, 1, 1], [w * 0.5, 1.04, -1], [w * 0.8, 1, 1]]) bunch(c, bx, h - 54 * s * k - 1.4, s * k, { ...P, ow: 1.7 }, { flip: f });
    const log = () => { c.beginPath(); c.roundRect(1, 1, w - 2, 20, 9); };
    shape(c, log, vg(c, 0, 21, '#F6BC72', '#DE9148', '#B0662A'));
    c.save(); log(); c.clip();
    c.fillStyle = 'rgba(255,232,182,.85)'; c.beginPath(); c.roundRect(10, 3.4, w - 28, 3, 1.5); c.fill();
    c.strokeStyle = 'rgba(132,70,26,.5)'; c.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { const lx = 18 + i * 25; c.beginPath(); c.moveTo(lx, 11 + (i % 2) * 3); c.quadraticCurveTo(lx + 8, 9 + (i % 2) * 3, lx + 15, 12 + (i % 2) * 2); c.stroke(); }
    c.restore();
    for (const ex of [7.4, w - 7.4]) { shape(c, () => { c.beginPath(); c.ellipse(ex, 11, 6, 9.4, 0, 0, TAU); }, '#FFE0A6', EDGE, 2); c.strokeStyle = 'rgba(200,126,58,.9)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(ex, 11, 3.2, 5.4, 0, 0, TAU); c.stroke(); }
    // เชือกพัน
    for (const rx of [20, w - 20]) for (let i = -1; i <= 1; i++) { const r = () => { c.beginPath(); c.roundRect(rx - 1.8 + i * 4.2, -0.6, 3.8, 23, 1.9); }; shape(c, r, i ? '#7DBB30' : '#97D241', '#4F7F1E', 1.4); }
  });
}

// ── เปลือกกล้วย (46×40) ──
function paintPeel(c, w, h) {
  const cx = w / 2, B = { ...P };
  const strip = (x1, y1, x2, y2, wd, inner) => {
    const pts = curve(cx + (x2 > cx ? 2 : x2 < cx ? -2 : 0), 12, x1, y1, x2, y2, 18);
    const f = (t) => (wd / 2) * (0.62 + 0.46 * Math.sin(Math.PI * Math.min(1, t * 0.9))) * (t > 0.82 ? 1 - ((t - 0.82) / 0.18) * 0.62 : 1);
    shape(c, () => ribbon(c, pts, f, f), inner ? vg(c, 10, h, '#FFF6CE', '#FFE9A2') : vg(c, 8, h, '#FFE54E', '#FFD22E', '#F4A915'), B.fruitEdge, 2.6);
    c.save(); ribbon(c, pts, f, f); c.clip();
    if (inner) { c.strokeStyle = 'rgba(232,186,92,.8)'; c.lineWidth = 1.2; for (const o of [-0.3, 0.2]) { c.beginPath(); pts.forEach((p, i) => { const px = p.x + p.nx * f(p.t) * o * 1.6, py = p.y + p.ny * f(p.t) * o * 1.6; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); } }
    else { ribbon(c, pts.slice(2, 16), (t) => f(t) * 0.74, (t) => -f(t) * 0.36); c.fillStyle = 'rgba(255,250,196,.95)'; c.fill(); ribbon(c, pts, (t) => -f(t) * 0.42, (t) => f(t) + 2); c.fillStyle = 'rgba(232,146,16,.5)'; c.fill(); }
    c.restore();
  };
  // แฉกหลังเห็นเนื้อในสีครีม แล้วแฉกข้างสองข้าง แล้วแฉกหน้า
  strip(cx - 4, 28, cx - 15, h - 9, 11, true); strip(cx + 4, 28, cx + 16, h - 9, 11, true);
  strip(cx - 7, 34, -4, h - 5, 13, false); strip(cx + 7, 34, w + 4, h - 5, 13, false);
  strip(cx - 0.6, 26, cx + 3.4, h - 1.2, 14, false);
  // คอเปลือกกับขั้ว
  const neck = () => { c.beginPath(); c.moveTo(cx - 4, 4); c.lineTo(cx + 4, 4); c.quadraticCurveTo(cx + 4.4, 15, cx + 8.4, 23); c.quadraticCurveTo(cx, 26, cx - 8.4, 23); c.quadraticCurveTo(cx - 4.4, 15, cx - 4, 4); c.closePath(); };
  shape(c, neck, vg(c, 3, 20, '#FFE75C', '#FFD334'), B.fruitEdge, 2.4);
  c.fillStyle = 'rgba(255,250,200,.95)'; c.beginPath(); c.moveTo(cx - 2.6, 6.4); c.quadraticCurveTo(cx - 2.8, 14, cx - 5.4, 20); c.lineTo(cx - 3, 20.6); c.quadraticCurveTo(cx - 0.6, 14, cx - 0.6, 6.4); c.closePath(); c.fill();
  // ซ่อนรอยต่อคอกับแฉกหน้า
  c.fillStyle = '#FFD738'; c.beginPath(); c.ellipse(cx + 0.4, 24.4, 5.4, 3.2, 0, 0, TAU); c.fill();
  shape(c, () => { c.beginPath(); c.roundRect(cx - 5.4, 0.6, 10.8, 5.4, 2.2); }, vg(c, 0, 6, '#B9803A', '#8A5220'), EDGE, 2);
}
export const BANANA_PROPS = {
  bananaField_Obstacle_Single_01: (ctx, x, y, w, h) => stamp(ctx, 'peel', x, y, w, h, paintPeel),
  bananaField_Obstacle_Single_02: (ctx, x, y, w, h) => stamp(ctx, 'bigstump', x, y, w, h, (c) => {
    paintStump(c, w, h, true);
    blade(c, 9, h, -40, 15, 5, P); blade(c, 11, h, -4, 18, 5.2, P); blade(c, w - 9, h, 42, 15, 5, P); blade(c, w - 12, h, 6, 17, 5, P);
  }),
};

// ─────────────────────────────────────────────────────────────
// พื้นเหยียบ — หน้าตาต่อเนื่องกับพื้นด่าน (หญ้าขอบหยัก + ดินส้ม + กรวดรูปไข่)
// ─────────────────────────────────────────────────────────────
const { ledgeThick: T } = LEVEL;
function pebble(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(148,64,26,.7)'; ctx.beginPath(); ctx.ellipse(x + 0.5, y + r * 0.18, r * 1.04, r * 0.56, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#F2AA6B'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,178,.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.22, y - r * 0.18, r * 0.42, r * 0.12, 0, 0, TAU); ctx.fill();
}
/** ตัวช่วยของ platforms.js ส่งเข้ามา (โครงเนิน/พื้นลอยอยู่ที่นั่นที่เดียว) */
export function bananaPlats({ platTop, traceAlong, alongTop, repeatMid, slab }) {
  const hill = {
    bodyTop: '#A4DC32',
    body(ctx, p, pts, cam) {
      // เนินหญ้าทั้งลูก: สันสว่าง ท้องเข้มลง แล้วกลับมาเท่าสีหญ้าของพื้นที่ฐาน (รอยต่อหาย)
      const L = p.x - cam, base = pts[pts.length - 1][1];
      const g = ctx.createLinearGradient(0, base - p.h, 0, base + 8);
      g.addColorStop(0, '#A9E034'); g.addColorStop(0.45, '#84C92A'); g.addColorStop(0.86, '#8ACD2C'); g.addColorStop(1, '#A8E034');
      ctx.fillStyle = g; ctx.fillRect(L, base - p.h - 2, p.w, p.h + 12);
      // แดดตกบนสันแล้วไล่จางลงมาในเนื้อเนิน (หลายชั้นบางซ้อนกัน = ไล่นุ่ม ไม่เห็นเส้น)
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [dy, lw, a] of [[13, 40, 0.1], [11, 31, 0.12], [9, 23, 0.16], [7, 16, 0.22], [5, 10, 0.34]]) {
        traceAlong(ctx, pts, cam, dy); ctx.lineWidth = lw; ctx.strokeStyle = `rgba(212,246,104,${a})`; ctx.stroke();
      }
      // กอหญ้าฝอยกับดอกจิ๋วโปรยทั่วเนิน (ผูกพิกัดโลก) — ลายเดียวกับทุ่งข้างหลัง
      for (let wx = Math.ceil(p.x / 15) * 15; wx < p.x + p.w; wx += 15) {
        const top = platTop(p, wx); if (top === null) continue;
        const r = hash(wx * 0.37), y = top + 17 + hash(wx * 0.71) * 44; if (y > base - 5) continue;
        const x = wx - cam + (r - 0.5) * 9;
        if (r > 0.84) {
          ctx.fillStyle = r > 0.92 ? '#FFFFFF' : '#FFD0D6';
          for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.6, 1.5, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFC93C'; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, TAU); ctx.fill(); continue;
        }
        ctx.strokeStyle = r < 0.42 ? 'rgba(70,150,30,.42)' : 'rgba(222,250,130,.6)'; ctx.lineWidth = 1.5;
        const k = 0.8 + r * 0.7;
        for (const a of [-4.4, -1.6, 1.6, 4.4]) { ctx.beginPath(); ctx.moveTo(x + a * 0.35, y); ctx.quadraticCurveTo(x + a * 0.5, y - 3.4 * k, x + a * k, y - (7.4 - Math.abs(a) * 0.6) * k); ctx.stroke(); }
      }
      traceAlong(ctx, pts, cam, 1.6); ctx.lineWidth = 5; ctx.strokeStyle = '#E6F97A'; ctx.stroke();
    },
    top(ctx, p, pts, cam) {
      alongTop(p, 54, 22, (x, y, r) => {
        const sx = x - cam;
        if (r > 0.6) { ctx.fillStyle = r > 0.8 ? '#FFFFFF' : '#FFC1C8'; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 2.5, y - 1 + Math.sin(a) * 2.5, 2, 0, TAU); ctx.fill(); } ctx.fillStyle = '#FFC02E'; ctx.beginPath(); ctx.arc(sx, y - 1, 1.6, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = '#8ACB2A'; for (const a of [-0.5, 0, 0.5]) { ctx.save(); ctx.translate(sx, y + 2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-1.4, 0); ctx.quadraticCurveTo(-2, -5, 0, -8); ctx.quadraticCurveTo(2, -5, 1.4, 0); ctx.fill(); ctx.restore(); } }
      });
    },
  };
  function ledge(ctx, x, y, w, wx) {
    // ก้อนดินใต้หญ้า: ปลายมนสองข้าง ท้องเรียบพอดีความหนาแท่ง
    const soil = () => { ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + w - 4, y + 6); ctx.quadraticCurveTo(x + w - 3, y + T, x + w - 24, y + T); ctx.lineTo(x + 24, y + T); ctx.quadraticCurveTo(x + 3, y + T, x + 4, y + 6); ctx.closePath(); };
    ctx.lineJoin = 'round';
    soil(); ctx.strokeStyle = '#8A4322'; ctx.lineWidth = 2.6; ctx.stroke();
    const g = ctx.createLinearGradient(0, y + 6, 0, y + T); g.addColorStop(0, '#C9662F'); g.addColorStop(0.4, '#E18A4C'); g.addColorStop(1, '#C5632F');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); soil(); ctx.clip();
    repeatMid(x, w, wx, 34, (sx, i, r) => pebble(ctx, sx + r * 10, y + 19 + (r - 0.5) * 3, 3.6 + r * 3.2), 20, 26);
    ctx.restore();
    // หญ้าหยักคลุมผิวบน
    const grass = (dy, col) => {
      ctx.fillStyle = col;
      repeatMid(x, w, wx, 18, (sx, i, r) => { ctx.beginPath(); ctx.ellipse(sx, y + 8 + dy, 10.5, 4.6 + r * 3, 0, 0, TAU); ctx.fill(); }, 10, 10);
      for (const ex of [x + 7, x + w - 7]) { ctx.beginPath(); ctx.arc(ex, y + 6 + dy, 7, 0, TAU); ctx.fill(); }
      ctx.fillRect(x + 7, y + dy, w - 14, 8);
    };
    grass(3.6, 'rgba(126,52,20,.45)'); grass(1.8, '#4C9A1E'); grass(0, '#96D62D');
    slab(ctx, x + 5, y, w - 10, 3.6, 1.8); ctx.fillStyle = '#E6F97A'; ctx.fill();
    ctx.fillStyle = 'rgba(208,244,96,.75)';
    repeatMid(x, w, wx, 40, (sx) => { ctx.beginPath(); ctx.ellipse(sx, y + 7, 7, 1.8, 0, 0, TAU); ctx.fill(); }, 14, 18);
  }
  ledge.shadow = 'rgba(70,96,10,.24)';
  return { hill, ledge };
}
