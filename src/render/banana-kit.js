// src/render/banana-kit.js
// ─────────────────────────────────────────────────────────────
// 🍌 ชิ้นส่วนวาดของอาณาจักรกล้วย — ใบ ลำต้น เครือกล้วย พุ่มไม้ ดอกไม้ หิน
// ใช้ร่วมกันสองที่: ฉากหลัง (banana-grove.js) กับสิ่งกีดขวาง (banana-obstacles.js)
// ลายเส้นตามภาพแบบของผู้ใช้ 28 ธ.ค. 2026: เส้นโค้งอวบมน ใบสองโทน (หน้าใบเหลืองเขียว / ท้องใบเขียวเข้ม)
//
// ── กติกาเส้นขอบ ──
// เส้นขอบวาด "ก่อน" แล้วเอาเนื้อสีทับ เส้นจึงอยู่นอกรูปครึ่งเดียว · แสงขาว/เงาทุกเส้นอยู่ใน clip ของรูป
// ของใกล้ = ขอบเข้มหนา · ของไกล = ขอบบางสีเขียวอ่อน (ส่ง style คนละชุด) · ไกลสุดไม่มีขอบ
// ─────────────────────────────────────────────────────────────
export const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

export function hash(n) {
  const s = Math.sin(n * 12.9898 + 4.1414) * 43758.5453;
  return s - Math.floor(s);
}

/** คลังภาพที่วาดเก็บไว้: sprite(key, กว้าง, สูง, วาด, ความละเอียด) — วาดครั้งแรกครั้งเดียว */
export function spriteStore(density = 2) {
  const kept = new Map();
  return (key, w, h, paint, k = density) => {
    const had = kept.get(key);
    if (had) return had;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c, w, h);
    cv.lw = w; cv.lh = h;   // ขนาดในหน่วยฉาก
    kept.set(key, cv);
    return cv;
  };
}

// ── ชุดสี ──
/** จานสีพื้นของด่าน (ช่องเดียวกับ stage.palette ที่ drawGround ใช้) */
/**
 * แถบภาพต่อซ้ำตามแนวนอน (หมอก ฟ้า ลาน): รอยต่อลงพิกเซลจอพอดีและไม่ทับกัน ภาพโปร่งแสงจึงไม่มีเส้นตั้งตรงรอยต่อ
 * T = { Q ความละเอียด, P ความยาวหนึ่งรอบ, at แถวบนในภาพ, h ความสูง } · shift = เลื่อนไปทางซ้ายเท่าไหร่
 */
export function tileAcross(ctx, im, T, shift, y, W) {
  const m = ctx.getTransform(), px = (x) => (Math.round(x * m.a + m.e) - m.e) / m.a, { Q, P, at = 0, h } = T, r = (shift + 12) % P;
  for (let x = -12 - (r < 0 ? r + P : r); x < W + 12; x += P) { const a = px(Math.max(-12, x)), b = px(Math.min(W + 12, x + P)); if (b <= a) continue; const s = Math.max(0, (a - x) * Q); ctx.drawImage(im, s, at * Q, Math.min(P * Q - s, (b - a) * Q), h * Q, a, y, b - a, h); }
}

export const BANANA_PAL = {
  ground: '#C8844C', crust: '#86D63C', crustTop: '#BBEC54', crumb: '#C8844C',
  pitEdge: '#55331F', pitFill: 'rgba(104,48,24,.94)', pitDeep: 'rgba(52,22,14,.98)',
};
/** ต้นไม้ชั้นใกล้: สีสด ขอบเข้ม */
export const NEAR = {
  ow: 2.6,
  leafEdge: '#3C7D17', leafHi: '#E4F462', leafTop: '#B9E032', leafMid: '#7CC425', leafLow: '#4CA31F', leafDark: '#2F8420', leafRib: 'rgba(28,92,20,.35)',
  trunkEdge: '#93501F', trunkHi: '#FFC98A', trunk: '#EE9F58', trunkLow: '#CF7A3A', band: 'rgba(168,84,34,.34)',
  fruitEdge: '#8C5010', fruitHi: '#FFF3A0', fruit: '#FFD93B', fruitLow: '#F5A916', tip: '#7A4312', cap: '#D9A32A',
  bush: ['#A6DE4B', '#66B936', '#3F9030'], bushEdge: '#3F7F1C',
  rock: ['#D9CBC6', '#AD9B98', '#85736F'], rockEdge: '#6B5550',
  petalEdge: '#B98A6A',
};
/** ต้นไม้ชั้นกลาง: สีนุ่มลง ขอบเขียวบาง */
export const MID = {
  ow: 1.5,
  leafEdge: '#64A94A', leafHi: '#E6F587', leafTop: '#C6E854', leafMid: '#93D14B', leafLow: '#6BBB4B', leafDark: '#4EA653', leafRib: 'rgba(60,130,60,.28)',
  trunkEdge: '#BF8350', trunkHi: '#F9D3A2', trunk: '#E6AC74', trunkLow: '#CB8A57', band: 'rgba(176,106,62,.28)',
  fruitEdge: '#C08A2C', fruitHi: '#FFF4B4', fruit: '#FFDF5C', fruitLow: '#F5BC3E', tip: '#A5702E', cap: '#D9B24C',
  bush: ['#A9DD63', '#79C558', '#57AD57'], bushEdge: '#64A94A',
  rock: ['#DDD6CF', '#B9AEA9', '#978B88'], rockEdge: '#8D7F7A',
  petalEdge: '#CDB294',
};

// ── เส้นโค้ง ──
/** จุดตามเส้นโค้งสามจุด พร้อมเส้นตั้งฉาก (n ชี้ขึ้นเมื่อเส้นวิ่งไปทางขวา) */
export function curve(x0, y0, x1, y1, x2, y2, n = 18) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * x1 + t * t * x2;
    const y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
    let dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1), dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1);
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    out.push({ x, y, nx: dy, ny: -dx, t });
  }
  return out;
}
/** เส้นทางต่อเนื่องแบบมน ผ่านกึ่งกลางของแต่ละคู่จุด */
function smooth(c, pts, start = true) {
  if (start) c.moveTo(pts[0][0], pts[0][1]);
  else c.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1];
    c.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2);
  }
  const l = pts[pts.length - 1];
  c.lineTo(l[0], l[1]);
}
/** แถบตามเส้นโค้ง: up/down = ความกว้างสองฝั่งเป็นฟังก์ชันของ t */
export function ribbon(c, pts, up, down) {
  c.beginPath();
  smooth(c, pts.map((p) => [p.x + p.nx * up(p.t), p.y + p.ny * up(p.t)]));
  smooth(c, [...pts].reverse().map((p) => [p.x - p.nx * down(p.t), p.y - p.ny * down(p.t)]), false);
  c.closePath();
}

// ─────────────────────────────────────────────────────────────
// ใบกล้วย
// ─────────────────────────────────────────────────────────────

/** ใบแหลมรูปหยดน้ำ (กอที่โคนต้น / ใบแซมสิ่งกีดขวาง) */
export function blade(c, x, y, ang, len, wd, P) {
  c.save(); c.translate(x, y); c.rotate(ang * RAD);
  const path = () => {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-wd * 0.95, -len * 0.3, -wd * 0.7, -len * 0.78, 0, -len);
    c.bezierCurveTo(wd * 0.7, -len * 0.78, wd * 0.95, -len * 0.3, 0, 0); c.closePath();
  };
  c.lineJoin = 'round';
  path(); c.strokeStyle = P.leafEdge; c.lineWidth = P.ow * 1.7; c.stroke();
  const g = c.createLinearGradient(-wd, -len, wd, 0);
  g.addColorStop(0, P.leafTop); g.addColorStop(0.55, P.leafMid); g.addColorStop(1, P.leafLow);
  c.fillStyle = g; c.fill();
  c.save(); path(); c.clip();
  c.fillStyle = P.leafDark; c.globalAlpha = 0.42;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wd * 0.1, -len * 0.5, 0, -len); c.lineTo(wd * 1.4, -len); c.lineTo(wd * 1.4, 0); c.closePath(); c.fill();
  c.globalAlpha = 0.7; c.strokeStyle = P.leafHi; c.lineWidth = Math.max(0.9, wd * 0.13); c.lineCap = 'round';
  c.beginPath(); c.moveTo(-wd * 0.42, -len * 0.34); c.quadraticCurveTo(-wd * 0.44, -len * 0.62, -wd * 0.14, -len * 0.84); c.stroke();
  c.restore(); c.restore();
}

// ─────────────────────────────────────────────────────────────
// ลำต้นกับผลกล้วย
// ─────────────────────────────────────────────────────────────

/** กล้วยหนึ่งลูก: จากขั้ว (x0,y0) โค้งผ่าน (x1,y1) ถึงปลาย (x2,y2) หนา w */
export function banana(c, x0, y0, x1, y1, x2, y2, w, P) {
  const pts = curve(x0, y0, x1, y1, x2, y2, 16);
  const f = (t) => w * 0.5 * (0.5 + 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.8)), 0.7)) * (t > 0.9 ? 1 - (t - 0.9) * 4.2 : 1);
  const path = () => ribbon(c, pts, f, f);
  c.save(); c.lineJoin = 'round';
  path(); c.strokeStyle = P.fruitEdge; c.lineWidth = P.ow * 1.9; c.stroke();
  const g = c.createLinearGradient(x0 - w, y0, x0 + w * 1.4, y2);
  g.addColorStop(0, P.fruit); g.addColorStop(0.55, P.fruit); g.addColorStop(1, P.fruitLow);
  c.fillStyle = g; c.fill();
  path(); c.clip();
  ribbon(c, pts, (t) => -f(t) * 0.3, (t) => f(t) + 2); c.fillStyle = P.fruitLow; c.globalAlpha = 0.62; c.fill();
  ribbon(c, pts.slice(3, 14), (t) => f(t) * 0.78, (t) => -f(t) * 0.36); c.fillStyle = P.fruitHi; c.globalAlpha = 0.92; c.fill();
  c.globalAlpha = 1;
  const e = pts[pts.length - 1];
  c.fillStyle = P.tip; c.beginPath(); c.arc(e.x, e.y, w * 0.24, 0, TAU); c.fill();
  c.restore();
}

/** เครือกล้วยห้อยจากยอดต้น — จุดแขวนอยู่ที่ (x, y) ขนาด s (สูงราว 58·s) */
export function bunch(c, x, y, s, P, { flip = 1, few = false } = {}) {
  c.save(); c.translate(x, y); c.scale(s * flip, s);
  const Q = { ...P, ow: P.ow / s };
  // ก้านโค้งจากต้น
  c.lineCap = 'round';
  c.strokeStyle = Q.trunkEdge; c.lineWidth = 7 + Q.ow * 1.6;
  c.beginPath(); c.moveTo(-9, -9); c.quadraticCurveTo(1, -10, 1, 4); c.stroke();
  c.strokeStyle = Q.trunk; c.lineWidth = 6; c.stroke();
  if (!few) { banana(c, 4, 8, 27, 20, 23, 44, 15, Q); banana(c, -4, 8, -21, 13, -29, 28, 14, Q); }
  else banana(c, 3, 8, 20, 20, 16, 40, 14, Q);
  banana(c, 3, 8, 17, 28, 9, 51, 16, Q);
  banana(c, -3, 8, -15, 24, -15, 45, 15, Q);
  if (!few) banana(c, 0, 8, 1, 30, -4, 54, 16, Q);
  // ขั้ว
  c.beginPath(); c.roundRect(-10, 0, 20, 11, 5);
  c.strokeStyle = Q.fruitEdge; c.lineWidth = Q.ow * 1.9; c.stroke();
  c.fillStyle = Q.cap; c.fill();
  c.fillStyle = 'rgba(255,244,170,.7)'; c.beginPath(); c.roundRect(-7, 2, 8, 3.4, 1.7); c.fill();
  c.restore();
}

const itemSprite = spriteStore(3);
/** กล้วยหนึ่งหวี ไอเท็มเก็บของโหมดรายสัปดาห์ — จุดกลางอยู่ที่ (x, y) */
export function drawBananaItem(ctx, x, y) {
  const img = itemSprite('item', 44, 44, (c) => {
    c.translate(22, 22); c.rotate(-0.16);
    const P = { ...NEAR, ow: 1.5 };
    banana(c, 2, -12, 16, -4, 11, 12, 11, P); banana(c, -1, -12, 5, 2, -2, 14, 11.5, P); banana(c, -3, -12, -8, 0, -15, 7, 11, P);
    c.beginPath(); c.roundRect(-6, -17, 11, 7, 2.6); c.strokeStyle = P.fruitEdge; c.lineWidth = 2.4; c.stroke(); c.fillStyle = P.cap; c.fill();
  });
  ctx.drawImage(img, x - 22, y - 22, 44, 44);
}

// ─────────────────────────────────────────────────────────────
// พุ่ม ดอก หิน หญ้า
// ─────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────
// ต้นกล้วยทั้งต้น
// ─────────────────────────────────────────────────────────────

