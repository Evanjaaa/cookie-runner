// src/town/potion/art.js
// ─────────────────────────────────────────────────────────────
// ภาพลานน้ำยาวิเศษ: หม้อปรุง 4 ใบ + ขวดน้ำยาลอยเหนือหม้อ + เห็ดลายจุด (ผู้ใช้ 23 ธ.ค. 2026 ตามภาพตัวอย่าง
//   "หม้อต้มเวทมนตร์สี่พลัง" "ขวดโพชันการ์ตูนหลากสี" "แถวเห็ดเด้งเวทมนตร์")
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน · พิกัดแต่ละชิ้น = พิกเซลของภาพตัวอย่าง จุดศูนย์ = กลางฐานบนพื้น
//   ย่อด้วย POT_K / VIAL_K ตอนวางในเมือง · หน้าซื้อน้ำยาใช้ตัววาดชุดเดียวกันขยายใหญ่
// ของนิ่งถูกแคชเป็นภาพ (world.js cached) · น้ำเดือด ฟอง ประกาย ขวดลอย วาดสดใน drawBrewLive
// ─────────────────────────────────────────────────────────────
import { GY, BREW_DX } from '../layout.js';
import { zoneDraw } from '../zone-shift.js';
import { cached } from '../world.js';
import { TAU, G, P, E, R, inside } from '../cafe/parts.js';
import { POTIONS } from './potions.js';

export const POT_K = 0.22, VIAL_K = 0.1;
const GOLD = ['#FFF0BC', '#F9CB66', '#CF8B3C'], GOLD_D = '#A8622F', BRONZE = ['#F6BE6A', '#D98E3E', '#A35E2C'];
const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
/** ภาพนิ่งชิ้นเล็กที่ตอนวาดถูกยืด/เอียง (ขวดลอย เห็ดเด้ง): ความคม k ส่งมาเอง ไม่ผูกกับการยืดของเฟรมนั้น (cached ของ world.js จะวาดใหม่ทุกเฟรม) */
const bits = new Map();
const sharp = (c, max) => { const m = c.getTransform(); return Math.min(max, Math.hypot(m.a, m.b)); };
function stamp(c, key, k, x, y, w, h, draw) {
  let e = bits.get(key);
  if (!e || Math.abs(e.k - k) > 0.02) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const g = cv.getContext('2d'); g.scale(k, k); g.translate(-x, -y); draw(g); bits.set(key, e = { cv, k });
  }
  c.drawImage(e.cv, x, y, w, h);
}
const pathOf = (d) => (typeof d === 'string' ? new Path2D(d) : d);
const oval = (x, y, rx, ry) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, TAU); return p; };
/** รูปทรงทึบ ไล่สีบน→ล่าง + ขอบบนรับแสง ขอบล่างเข้ม (แทนเส้นขอบ) */
function solid(c, d, cols, y0, y1, { hi = 0.55, lo = 0.3, w = 7, ink = '70,24,60' } = {}) {
  const p = pathOf(d);
  c.fillStyle = G(c, 0, y0, 0, y1, ...cols); c.fill(p);
  inside(c, p, () => {
    c.lineWidth = w; c.lineJoin = 'round';
    c.save(); c.translate(0, w * 0.46); c.strokeStyle = `rgba(255,255,255,${hi})`; c.stroke(p); c.restore();
    c.save(); c.translate(0, -w * 0.46); c.strokeStyle = `rgba(${ink},${lo})`; c.stroke(p); c.restore();
  });
  return p;
}
/** ท่อทองโค้ง (หูหม้อ ลายม้วน): เงา → เนื้อ → แสงกลางเส้น */
function tube(c, d, w, cols = GOLD, sh = 0) {
  const p = pathOf(d); c.lineCap = 'round'; c.lineJoin = 'round';
  if (sh) { c.save(); c.translate(0, sh); P(c, p, null, 'rgba(60,14,50,.3)', w); c.restore(); }
  P(c, p, null, cols[2], w); c.save(); c.translate(-w * 0.04, -w * 0.08); P(c, p, null, cols[1], w * 0.74); c.translate(-w * 0.05, -w * 0.1); P(c, p, null, cols[0], w * 0.26); c.restore();
}
const pair = (c, fn) => { for (const d of [-1, 1]) { c.save(); c.scale(-d, 1); fn(d); c.restore(); } };   // วาดชิ้นซ้าย แล้วกลับด้านเป็นชิ้นขวา

// ── ลายบนหม้อ/ขวด (รูปเดียวกันทั้งสองที่ ต่างกันแค่สี) ──
const star4 = (x, y, r, k = 0.3) => { const q = r * k; return `M${x} ${y - r} C${x + q * 0.5} ${y - q} ${x + q} ${y - q * 0.5} ${x + r * 0.86} ${y} C${x + q} ${y + q * 0.5} ${x + q * 0.5} ${y + q} ${x} ${y + r} C${x - q * 0.5} ${y + q} ${x - q} ${y + q * 0.5} ${x - r * 0.86} ${y} C${x - q} ${y - q * 0.5} ${x - q * 0.5} ${y - q} ${x} ${y - r}Z`; };
const arrowUp = (x, y, hw, hh, sw, sh) => `M${x} ${y} L${x + hw} ${y + hh} L${x + sw} ${y + hh} V${y + hh + sh} H${x - sw} V${y + hh} L${x - hw} ${y + hh}Z`;
const arrowIn = (x, y, d, k = 1) => `M${x} ${y} L${x - d * 46 * k} ${y - 48 * k} V${y - 22 * k} H${x - d * 100 * k} V${y + 22 * k} H${x - d * 46 * k} V${y + 48 * k}Z`;
const BOLT = 'M75 -112 L-2 -104 L-68 16 L-18 14 L-44 112 L88 -32 L36 -34Z';
function pawPath(x, y, s) {
  const p = new Path2D(), q = new Path2D('M0 -1 C4.6 -1.4 9 3.4 8.6 7.2 C8 10.8 4 9.4 0 9.4 C-4 9.4 -8 10.8 -8.6 7.2 C-9 3.4 -4.6 -1.4 0 -1Z');
  for (const [a, b, r] of [[-9.2, -1.6, -0.4], [-3.9, -6.8, -0.12], [3.9, -6.8, 0.12], [9.2, -1.6, 0.4]]) { const e = new Path2D(); e.ellipse(0, 0, 3, 3.9, 0, 0, TAU); q.addPath(e, new DOMMatrix().translate(a, b).rotate(r * 57.3)); }
  p.addPath(q, new DOMMatrix([s, 0, 0, s, x, y])); return p;
}
/** ลายทองนูน: เงาใต้ลาย → ทองไล่สี → ขอบบนรับแสง */
function gilt(c, d, y0, y1, up = 4) {
  const p = pathOf(d); c.lineJoin = 'round';
  c.save(); c.translate(0, up); P(c, p, 'rgba(50,8,46,.42)', 'rgba(50,8,46,.42)', 5); c.restore();
  P(c, p, G(c, 0, y0, 0, y1, ...GOLD), GOLD_D, 0.01);
  inside(c, p, () => { c.save(); c.translate(0, 3); P(c, p, null, 'rgba(255,252,226,.75)', 4); c.restore(); c.save(); c.translate(0, -2.4); P(c, p, null, 'rgba(150,80,30,.35)', 4); c.restore(); });
}
const line = (c, d, w) => { c.lineCap = 'round'; c.save(); c.translate(0, 3.4); P(c, d, null, 'rgba(50,8,46,.4)', w); c.restore(); P(c, d, null, '#EBB455', w); c.save(); c.translate(0, -w * 0.16); P(c, d, null, '#FFE7A2', w * 0.46); c.restore(); };

// ── หม้อ ───────────────────────────────────────────────────────
// rim = ขอบนอกปากหม้อ [y, rx, ry] · inn = ขอบใน · body = ตัวหม้อ · liq = น้ำยา · feet แบ่งหลัง/หน้าตัวหม้อ
const claw = 'M-168 -120 L-108 -92 C-114 -52 -130 -24 -160 -24 C-186 -24 -200 -42 -194 -60 C-189 -73 -172 -75 -166 -63 C-157 -74 -158 -98 -168 -120Z';
const slab = 'M-254 -138 C-236 -154 -206 -136 -190 -122 L-142 -100 L-146 -72 Q-148 -64 -160 -62 L-161 -18 Q-162 -8 -174 -7 C-204 -2 -244 -2 -266 -8 Q-278 -10 -277 -20 L-275 -52 Q-274 -60 -264 -62 C-246 -66 -240 -74 -242 -84 C-254 -98 -260 -118 -254 -138Z';
const POTS = {
  zoom: {
    rim: [-423, 191, 60], inn: [-430, 156, 35], cols: ['#B85489', '#8A3266', '#571A49'], dark: '#3E0F36', liq: ['#FFE374', '#FFA526', '#EF6D0C'], glow: '255,176,64',
    body: 'M-152 -396 C-212 -350 -228 -290 -228 -235 C-228 -122 -120 -62 0 -62 C120 -62 228 -122 228 -235 C228 -290 212 -350 152 -396Z', y: [-396, -62], gloss: [-150, -316, 17, 46],
    ear: ['M-174 -346 C-172 -388 -216 -394 -236 -370 C-254 -346 -242 -320 -222 -322 C-207 -324 -206 -340 -217 -344', 25],
    back(c) { pair(c, () => solid(c, claw, BRONZE, -120, -24)); },
    front(c) { solid(c, 'M-33 -74 C-38 -58 -23 -52 -21 -41 C-33 -33 -33 3 0 3 C33 3 33 -33 21 -41 C23 -52 38 -58 33 -74 C20 -88 -20 -88 -33 -74Z', BRONZE, -84, 3); },
    mark(c) {
      pair(c, () => { line(c, 'M-22 -192 C-66 -204 -66 -258 -114 -260 C-142 -260 -142 -226 -121 -225 C-107 -225 -106 -241 -117 -243', 8); line(c, 'M-24 -188 C-54 -176 -82 -190 -76 -209 C-72 -220 -56 -216 -60 -205', 7);
        gilt(c, 'M-124 -276 C-122 -290 -128 -298 -136 -302 C-144 -292 -140 -280 -124 -276Z M-134 -268 C-146 -262 -154 -266 -158 -274 C-150 -284 -138 -280 -134 -268Z', -300, -262, 3); });
      gilt(c, pawPath(0, -282, 6.2), -344, -219); gilt(c, star4(0, -184, 25), -209, -159);
    },
  },
  giant: {
    rim: [-472, 238, 72], inn: [-482, 206, 45], cols: ['#A263D8', '#6B2FA4', '#3F1270'], dark: '#2B0A52', liq: ['#F1C8FF', '#C97FF5', '#9546DA'], glow: '206,130,255',
    body: 'M-192 -434 C-272 -392 -304 -320 -304 -260 C-304 -118 -170 -50 0 -50 C170 -50 304 -118 304 -260 C304 -320 272 -392 192 -434Z', y: [-434, -50], gloss: [-198, -340, 21, 58],
    ear: ['M-216 -392 C-214 -442 -270 -450 -296 -418 C-320 -386 -304 -338 -278 -340 C-259 -342 -257 -363 -272 -368', 35],
    back() {},
    front(c) {
      pair(c, () => { solid(c, slab, BRONZE, -146, -6, { w: 9 }); tube(c, 'M-206 -70 C-228 -58 -246 -78 -234 -94 C-224 -106 -206 -98 -210 -86', 9, [BRONZE[0], '#B9702F', '#9C5A28']); });
      solid(c, 'M-54 -92 Q0 -102 54 -92 Q58 -78 52 -70 L42 -62 V-42 L54 -34 Q60 -14 54 -2 Q0 8 -54 -2 Q-60 -14 -54 -34 L-42 -42 V-62 L-52 -70 Q-58 -78 -54 -92Z', BRONZE, -98, 4, { w: 9 });
      R(c, -40, -60, 80, 5, 2.5, 'rgba(110,52,20,.3)'); R(c, -40, -42, 80, 5, 2.5, 'rgba(255,240,196,.5)');
    },
    mark(c) {
      pair(c, () => { line(c, 'M-26 -142 C-84 -162 -102 -236 -168 -240 C-186 -241 -192 -222 -178 -214', 13); line(c, 'M-28 -138 C-66 -156 -92 -194 -136 -190 C-154 -188 -154 -166 -138 -166', 12); gilt(c, arrowUp(-116, -322, 25, 27, 11, 38), -322, -256); });
      gilt(c, arrowUp(0, -388, 60, 62, 29, 44), -388, -282, 5); gilt(c, pawPath(0, -238, 7.4), -312, -165, 5); gilt(c, star4(0, -138, 29), -168, -108);
    },
  },
  tiny: {
    rim: [-305, 132, 49], inn: [-312, 101, 28], cols: ['#F884AC', '#DA477C', '#A22459'], dark: '#7A163F', liq: ['#FFC6E2', '#FF7DBC', '#EE4A98'], glow: '255,128,190',
    body: 'M-104 -280 C-152 -250 -174 -196 -174 -150 C-174 -68 -95 -22 0 -22 C95 -22 174 -68 174 -150 C174 -196 152 -250 104 -280Z', y: [-280, -22], gloss: [-112, -218, 13, 34],
    ear: ['M-124 -246 C-122 -277 -156 -281 -170 -262 C-182 -243 -172 -225 -158 -226 C-147 -227 -146 -239 -154 -242', 19],
    back(c) { pair(c, () => solid(c, 'M-116 -44 C-116 -12 -108 2 -90 2 C-72 2 -64 -12 -64 -40Z', BRONZE, -44, 2)); },
    front(c) { solid(c, 'M-21 -30 C-21 -8 -13 2 0 2 C13 2 21 -8 21 -30 Q0 -24 -21 -30Z', BRONZE, -30, 2); },
    mark(c) {
      pair(c, () => { line(c, 'M-20 -108 C-44 -112 -58 -142 -82 -138 C-100 -134 -94 -112 -80 -116 C-73 -119 -78 -128 -84 -124', 7); });
      gilt(c, arrowIn(-57, -178, 1, 0.58), -208, -148); gilt(c, arrowIn(57, -178, -1, 0.58), -208, -148); gilt(c, pawPath(0, -184, 4.9), -232, -136); gilt(c, star4(0, -100, 22), -122, -78);
    },
  },
  soap: {
    rim: [-400, 188, 61], inn: [-408, 153, 38], cols: ['#A9EEDB', '#5FC8B1', '#2C8C82'], dark: '#1C6A66', liq: ['#D2FFF6', '#6BEBDB', '#2CBFB6'], glow: '130,255,226',
    body: 'M-150 -368 C-212 -326 -234 -265 -234 -205 C-234 -92 -125 -24 0 -24 C125 -24 234 -92 234 -205 C234 -265 212 -326 150 -368Z', y: [-368, -24], gloss: [-152, -282, 17, 46],
    ear: ['M-176 -318 C-174 -360 -218 -366 -238 -342 C-256 -318 -244 -290 -224 -292 C-209 -294 -208 -310 -219 -314', 26],
    back(c) { pair(c, () => { solid(c, oval(-141, -34, 34, 34), GOLD, -68, 0); E(c, -152, -47, 10, 7, 'rgba(255,255,255,.75)', -0.6); }); },
    front(c) { solid(c, 'M-23 -30 C-23 -8 -14 2 0 2 C14 2 23 -8 23 -30 Q0 -24 -23 -30Z', GOLD, -30, 2); },
    mark(c) {
      line(c, 'M-82 -150 Q-56 -136 -24 -126 M82 -152 Q56 -136 24 -126', 7);
      for (const [x, y, r] of [[-114, -214, 33], [118, -218, 33], [-67, -276, 17], [-82, -150, 15], [82, -153, 16]]) { P(c, oval(x, y + 3, r, r), null, 'rgba(12,70,70,.35)', r * 0.3); P(c, oval(x, y, r, r), rg(c, x - r * 0.3, y - r * 0.4, r * 1.3, [0, '#C9FFF3'], [0.5, '#7FE0CE'], [1, '#3FA89A']), '#F3C467', r * 0.3); P(c, oval(x, y - r * 0.03, r, r), null, 'rgba(255,240,190,.85)', r * 0.11); E(c, x - r * 0.3, y - r * 0.38, r * 0.26, r * 0.17, 'rgba(255,255,255,.9)', -0.6); }
      gilt(c, oval(73, -272, 11, 11), -283, -261, 3); gilt(c, pawPath(0, -216, 5.7), -272, -160); gilt(c, star4(0, -124, 27), -152, -96);
    },
  },
};
function drawPotStill(c, id) {
  const D = POTS[id], [ry0, rx, ry] = D.rim, [iy, ix, ih] = D.inn, [y0, y1] = D.y;
  // เงาบนพื้น
  E(c, 0, -4, rx * 1.3, 20, 'rgba(70,30,90,.2)'); E(c, 0, -3, rx * 0.98, 13, 'rgba(60,20,80,.24)');
  D.back(c);
  const b = new Path2D(D.body), W = rx * 1.24;
  c.fillStyle = G(c, 0, y0, 0, y1, D.cols[0], [0.42, D.cols[1]], D.cols[2]); c.fill(b);
  inside(c, b, () => {
    c.fillStyle = rg(c, -W * 0.42, y0 + (y1 - y0) * 0.3, W * 0.95, [0, 'rgba(255,255,255,.34)'], [0.5, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-W, y0, W * 2, y1 - y0);
    c.fillStyle = rg(c, W * 0.75, y1 + 10, W * 1.1, [0, 'rgba(30,0,50,.42)'], [0.6, 'rgba(30,0,50,.14)'], [1, 'rgba(30,0,50,0)']); c.fillRect(-W, y0, W * 2, y1 - y0);
    // แสงสะท้อนจากพื้นใต้ท้องหม้อ + เงาปากหม้อทาบตัว
    c.save(); c.translate(-5, -9); for (const w of [26, 18, 10]) P(c, b, null, 'rgba(255,220,250,.06)', w); c.restore();
    c.globalAlpha = 0.34; for (const q of [38, 29, 20]) E(c, 0, ry0 + q, rx * 1.04, ry * 1.02, D.dark); c.globalAlpha = 1;
    const [gx, gy, gw, gh] = D.gloss; E(c, gx, gy, gw, gh, G(c, 0, gy - gh, 0, gy + gh, 'rgba(255,255,255,.62)', 'rgba(255,255,255,.16)'), 0.56); E(c, gx - gw * 1.5, gy + gh * 1.42, gw * 0.55, gh * 0.24, 'rgba(255,255,255,.34)', 0.5);
  });
  D.mark(c);
  pair(c, () => { tube(c, D.ear[0], D.ear[1], GOLD, 5); });
  D.front(c);
  // ปากหม้อทองกลมมน: ด้านล่างเข้ม → วงทอง → แสงพาดกลางขอบ
  const ring = new Path2D(); ring.ellipse(0, ry0, rx, ry, 0, 0, TAU); ring.ellipse(0, iy, ix, ih, 0, 0, TAU, true);
  P(c, oval(0, iy, ix + 1, ih + 1), G(c, 0, iy - ih, 0, iy + ih, D.dark, D.cols[2]));
  c.fillStyle = G(c, -rx, 0, rx, 0, '#FFE6A0', [0.3, '#FFD983'], [0.72, '#F2BE5C'], '#D39240'); c.fill(ring, 'evenodd');
  c.save(); c.clip(ring, 'evenodd');
  P(c, oval(0, ry0 - ry * 0.1, rx, ry), null, 'rgba(168,92,36,.55)', ry * 0.2);
  P(c, oval(0, (ry0 + iy) / 2 + ry * 0.02, (rx + ix) / 2, (ry + ih) / 2), null, 'rgba(255,250,222,.8)', ry * 0.17);
  P(c, oval(0, iy, ix, ih), null, 'rgba(150,80,30,.4)', ry * 0.1);
  c.restore();
  // น้ำยาในหม้อ
  inside(c, oval(0, iy, ix, ih), () => {
    const ly = iy + ih * 0.26, lx = ix * 0.97, lh = ih * 0.86;
    P(c, oval(0, ly, lx, lh), rg(c, -lx * 0.2, ly + lh * 0.2, lx, [0, D.liq[0]], [0.5, D.liq[1]], [1, D.liq[2]]));
    E(c, 0, iy - ih * 0.8, ix, ih * 0.62, 'rgba(50,0,50,.2)');
  });
}
/** น้ำยาเดือด: ลายน้ำวน + ฟองโป่งขึ้นแล้วแตก (พิกัดหม้อ) */
function boil(c, id, t) {
  const D = POTS[id], [iy, ix, ih] = D.inn, ly = iy + ih * 0.26, s = ix / 156;
  inside(c, oval(0, iy, ix, ih), () => {
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = t * 0.012 + i * 2.1, w = ix * (0.34 + 0.14 * i);
      c.strokeStyle = i % 2 ? 'rgba(255,255,255,.32)' : D.liq[0]; c.globalAlpha = i % 2 ? 1 : 0.6; c.lineWidth = 7 * s;
      c.beginPath(); c.ellipse(Math.cos(a) * 12, ly + Math.sin(a) * 3, w, ih * (0.26 + 0.17 * i), 0, a, a + 1.5 + 0.4 * i); c.stroke();
    }
    c.globalAlpha = 1;
  });
  for (let i = 0; i < 4; i++) {   // ฟองโป่งบนผิว
    const L = 130 + i * 24, n = Math.floor((t + i * 47) / L), u = ((t + i * 47) % L) / L, x = (rnd(n * 7 + i) - 0.5) * 1.35 * ix, y = ly + (rnd(n * 3 + i * 5) - 0.42) * ih * 0.7;
    const r = (19 + 20 * rnd(n + i * 9)) * s * Math.min(1, u * 1.6);
    if (u > 0.93) continue;
    E(c, x, y + r * 0.12, r * 1.05, r * 0.4, 'rgba(90,0,60,.18)');
    const p = new Path2D(); p.ellipse(x, y, r, r, 0, Math.PI, 0); p.ellipse(x, y, r, r * 0.36, 0, 0, Math.PI); P(c, p, rg(c, x - r * 0.3, y - r * 0.5, r * 1.5, [0, D.liq[0]], [0.55, D.liq[1]], [1, D.liq[2]]));
    E(c, x - r * 0.32, y - r * 0.52, r * 0.24, r * 0.16, 'rgba(255,255,255,.9)', -0.6);
  }
}

// ── ฟอง/ประกายที่ลอยขึ้น ────────────────────────────────────────
const sprites = new Map();
/** ภาพเล็กสำเร็จ (64 px): ฟองสี · ฟองสบู่รุ้ง · ดาวฝุ่น — วาดครั้งเดียวใช้ซ้ำทั้งลานและเอฟเฟกต์ตามตัว */
export function sprite(kind) {
  let cv = sprites.get(kind);
  if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = 96;
  const c = cv.getContext('2d'); c.translate(48, 48); c.scale(1.5, 1.5);
  if (kind.startsWith('soap')) soapBubble(c, 0, 0, 27, +kind.slice(4) || 0);
  else if (kind.startsWith('dust')) {
    const col = [['255,206,84', '#FFF3A8', '#FFAE1F'], ['255,160,70', '#FFE0A0', '#FF8420'], ['255,150,206', '#FFE4F2', '#FF73B4']][+kind.slice(4) || 0];
    c.fillStyle = rg(c, 0, 0, 30, [0, `rgba(${col[0]},.8)`], [0.42, `rgba(${col[0]},.32)`], [1, `rgba(${col[0]},0)`]); c.fillRect(-32, -32, 64, 64);
    P(c, star4(0, 0, 23, 0.36), G(c, 0, -20, 0, 20, col[1], col[2])); P(c, star4(0, 0, 12, 0.36), 'rgba(255,255,255,.9)');
  } else {
    const L = POTS[kind].liq;
    P(c, oval(0, 0, 27, 27), rg(c, -8, -11, 40, [0, L[0]], [0.45, L[1]], [1, L[2]])); inside(c, oval(0, 0, 27, 27), () => P(c, oval(-2, -3, 27, 27), null, 'rgba(255,255,255,.3)', 4)); E(c, -10, -12, 7.5, 5, 'rgba(255,255,255,.95)', -0.6);
  }
  sprites.set(kind, cv); return cv;
}
/** ฟองสบู่ใส ๆ สีรุ้ง */
export function soapBubble(c, x, y, r, hue = 0) {
  const p = oval(x, y, r, r), Q = [['#FFB8E4', '#A9DCFF', '#FFF3A6'], ['#C5B4FF', '#FFC4EA', '#A8F2E4'], ['#A6F0FF', '#D6C2FF', '#FFD3E6']][hue % 3];
  c.save();
  c.globalAlpha *= 0.62; P(c, p, G(c, x - r, y - r, x + r, y + r, Q[0], [0.5, Q[1]], Q[2])); c.globalAlpha /= 0.62;
  inside(c, p, () => {
    c.fillStyle = rg(c, x, y, r, [0, 'rgba(255,255,255,.4)'], [0.6, 'rgba(255,255,255,.06)'], [1, 'rgba(255,255,255,0)']); c.fillRect(x - r, y - r, r * 2, r * 2);
    P(c, oval(x, y, r * 0.95, r * 0.95), null, G(c, x - r, y - r, x + r, y + r, '#FF9FD8', [0.35, '#B79BFF'], [0.65, '#7FD3FF'], '#FFE486'), r * 0.13);
    E(c, x + r * 0.42, y + r * 0.5, r * 0.26, r * 0.13, 'rgba(255,255,255,.55)', -0.75);
  });
  E(c, x - r * 0.38, y - r * 0.44, r * 0.27, r * 0.16, 'rgba(255,255,255,.95)', -0.7);
  c.restore();
}
const put = (c, kind, x, y, r) => c.drawImage(sprite(kind), x - r * 1.18, y - r * 1.18, r * 2.36, r * 2.36);
/** ของที่ลอยจากปากหม้อ: ฟองตามสีน้ำยา + สัญลักษณ์ของฤทธิ์ (สายฟ้า ลูกศรขึ้น ลูกศรบีบเข้า ฟองรุ้ง) */
function rise(c, id, t, still) {
  const D = POTS[id], [iy, ix] = D.inn, s = ix / 156, soap = id === 'soap';
  for (let i = 0; i < (soap ? 7 : 5); i++) {
    const L = 170 + i * 21, n = Math.floor((t + i * 61) / L), u = still ? (i * 0.23 + 0.12) % 1 : ((t + i * 61) % L) / L, side = i % 2 ? 1 : -1;
    const x = side * (ix * (0.34 + 0.5 * rnd(n * 5 + i))) + Math.sin(t * 0.03 + i * 2) * 9, y = iy - 14 - u * (soap ? 210 : 168) * Math.max(s, 0.8), r = (soap ? 15 + 24 * rnd(n + i * 3) : 9 + 15 * rnd(n + i * 3)) * Math.max(s, 0.8) * Math.min(1, 0.4 + u * 1.8);
    c.globalAlpha = Math.min(1, u * 6, (1 - u) * 4); put(c, soap ? 'soap' + ((n + i) % 3) : id, x, y, r);
  }
  c.globalAlpha = 1;
  if (id === 'zoom') {
    // สายฟ้าแลบ 2 เส้นสลับจังหวะ + ประกายดาว
    for (const [i, x, y, k, a] of [[0, 128, -96, 0.42, 0.2], [1, -136, -74, 0.34, -0.3]]) {
      const v = still ? 1 : Math.max(0, Math.sin(t * 0.055 + i * 2.6)) ** 0.5 * (0.75 + 0.25 * Math.sin(t * 0.9 + i));
      if (v < 0.05) continue;
      c.save(); c.translate(x, iy + y); c.rotate(a); c.scale(k, k); c.globalAlpha = 0.5 * v; P(c, BOLT, null, '#FFF0A0', 34); c.globalAlpha = v; P(c, BOLT, G(c, 0, -112, 0, 112, '#FFF9C9', '#FFD23E', '#FF9E1B')); inside(c, new Path2D(BOLT), () => { c.translate(6, 5); P(c, BOLT, null, 'rgba(255,255,255,.8)', 9); }); c.restore();
    }
    for (let i = 0; i < 4; i++) { const v = still ? 0.8 : Math.max(0, Math.sin(t * 0.06 + i * 1.7)); if (v > 0.05) { c.globalAlpha = v; put(c, 'dust0', [-176, 172, -92, 60][i], iy - [46, 58, 150, 176][i], 17 * (0.7 + v * 0.5)); } }
  } else if (id === 'giant') {
    for (let i = 0; i < 3; i++) { const u = still ? 0.3 + i * 0.2 : ((t * 0.0062 + i / 3) % 1), x = [-172, 168, 118][i], k = 0.62 + 0.2 * (i % 2); c.save(); c.translate(x, iy + 6 - u * 138); c.scale(k, k); c.globalAlpha = Math.min(1, u * 5, (1 - u) * 3.4); gilt(c, arrowUp(0, -38, 40, 40, 17, 38), -38, 40, 3); c.restore(); }
  } else if (id === 'tiny') {
    const q = still ? 0.5 : 0.5 + 0.5 * Math.sin(t * 0.07); c.save(); c.globalAlpha = 0.95;
    for (const d of [-1, 1]) gilt(c, arrowIn(d * -(78 - 15 * q), iy - 92, d, 0.5), iy - 118, iy - 66, 3); c.restore();
  } else for (let i = 0; i < 3; i++) { const v = still ? 0.7 : Math.max(0, Math.sin(t * 0.05 + i * 2.1)); if (v > 0.05) { c.globalAlpha = v; put(c, 'dust2', [-168, 170, 96][i], iy - [40, 66, 176][i], 13); } }
  c.globalAlpha = 1;
}

// ── ขวดน้ำยา ───────────────────────────────────────────────────
const VIAL = {
  zoom: { h: 606, neck: [70, -520, -442], cork: [80, 62, -592], glass: 'M-68 -470 V-428 C-68 -408 -104 -386 -150 -346 L-181 -329 Q-188 -322 -184 -310 L-109 -24 Q-103 0 -80 0 H80 Q103 0 109 -24 L184 -310 Q188 -322 181 -329 L150 -346 C104 -386 68 -408 68 -428 V-470Z',
    liq: 'M-98 -388 H98 L153 -334 Q159 -328 157 -318 L88 -40 Q84 -22 66 -22 H-66 Q-84 -22 -88 -40 L-157 -318 Q-159 -328 -153 -334Z', top: -388, tint: ['#FFF1DE', '#FFD9B8'], cols: ['#FFC94F', '#FFA02A', '#F07A12'], edge: '#C96A24' },
  giant: { h: 668, neck: [84, -596, -500], cork: [80, 63, -664], glass: 'M-82 -545 V-498 C-82 -484 -104 -480 -128 -466 C-206 -426 -254 -340 -254 -248 C-254 -108 -140 0 0 0 C140 0 254 -108 254 -248 C254 -340 206 -426 128 -466 C104 -480 82 -484 82 -498 V-545Z',
    liq: 'M-120 -430 H120 C184 -394 224 -326 224 -248 C224 -124 124 -28 0 -28 C-124 -28 -224 -124 -224 -248 C-224 -326 -184 -394 -120 -430Z', top: -430, tint: ['#F6E9FF', '#DDBDF8'], cols: ['#D9A2FA', '#B668EC', '#8C3FD0'], edge: '#7A3CB8' },
  tiny: { h: 512, neck: [62, -438, -372], cork: [62, 48, -508], glass: 'M-52 -400 V-376 C-54 -330 -84 -300 -120 -250 C-150 -208 -158 -182 -158 -155 C-158 -64 -88 0 0 0 C88 0 158 -64 158 -155 C158 -182 150 -208 120 -250 C84 -300 54 -330 52 -376 V-400Z',
    liq: 'M-62 -306 H62 C78 -282 98 -258 112 -232 C128 -204 132 -180 132 -155 C132 -78 74 -24 0 -24 C-74 -24 -132 -78 -132 -155 C-132 -180 -128 -204 -112 -232 C-98 -258 -78 -282 -62 -306Z', top: -306, tint: ['#FFEBF4', '#FFC6DE'], cols: ['#FF9CC6', '#FF6BA6', '#E83F84'], edge: '#C93D78' },
  soap: { h: 552, neck: [82, -488, -412], cork: [78, 62, -546], glass: 'M-80 -450 V-404 C-80 -392 -100 -388 -118 -378 C-178 -344 -214 -280 -214 -208 C-214 -92 -120 0 0 0 C120 0 214 -92 214 -208 C214 -280 178 -344 118 -378 C100 -388 80 -392 80 -404 V-450Z',
    liq: 'M-112 -348 H112 C158 -318 186 -266 186 -208 C186 -106 104 -26 0 -26 C-104 -26 -186 -106 -186 -208 C-186 -266 -158 -318 -112 -348Z', top: -348, tint: ['#EAFFFA', '#BDF3E8'], cols: ['#8DF3DF', '#4FDCC6', '#1FB5A6'], edge: '#2C9C90' },
};
const creamy = (c, d, y0, y1, sh) => { const p = pathOf(d); c.save(); c.translate(0, 5); P(c, p, sh, sh, 9); c.restore(); P(c, p, G(c, 0, y0, 0, y1, '#FFFFFB', '#FFF6DC', '#FCE3B4')); };
const VIAL_MARK = {
  zoom(c) { c.save(); c.translate(0, -212); creamy(c, BOLT, -112, 112, 'rgba(196,92,8,.5)'); c.restore(); creamy(c, star4(-72, -330, 40), -370, -290, 'rgba(196,92,8,.45)'); creamy(c, star4(48, -106, 38), -144, -68, 'rgba(196,92,8,.45)'); },
  giant(c) { creamy(c, arrowUp(0, -398, 116, 118, 47, 78), -398, -200, 'rgba(92,28,150,.42)'); creamy(c, pawPath(0, -128, 5.8), -184, -70, 'rgba(92,28,150,.42)'); },
  tiny(c) { for (const d of [-1, 1]) creamy(c, arrowIn(d * -7, -164, d, 1.02), -214, -114, 'rgba(178,26,90,.42)'); },
  soap(c) { for (const [x, y, r, h] of [[-34, -214, 82, 0], [104, -284, 44, 1], [82, -128, 48, 2], [-92, -92, 32, 1]]) { P(c, oval(x, y, r + 4, r + 4), 'rgba(16,140,130,.32)'); E(c, x, y, r, r, 'rgba(255,255,255,.55)'); soapBubble(c, x, y, r, h); } },
};
export function drawVial(c, id) {
  const V = VIAL[id], g = new Path2D(V.glass), H = V.h, [nw, n0, n1] = V.neck, [cw, cb, cy] = V.cork;
  // แก้ว
  c.save(); c.globalAlpha *= 0.94; c.fillStyle = G(c, 0, -H, 0, 0, ...V.tint); c.fill(g); c.restore();
  inside(c, g, () => {
    const q = new Path2D(V.liq);
    c.fillStyle = G(c, 0, V.top, 0, -20, ...V.cols); c.fill(q);
    inside(c, q, () => {
      E(c, 0, V.top + 4, 260, 58, 'rgba(255,255,255,.26)'); E(c, 0, V.top - 6, 150, 20, V.edge + '55');
      c.fillStyle = rg(c, -70, V.top * 0.62, 230, [0, 'rgba(255,255,255,.28)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-270, -H, 540, H);
      E(c, 0, -14, 200, 34, 'rgba(255,255,255,.24)');
    });
    c.lineJoin = 'round'; P(c, g, null, V.edge + '4A', 20); P(c, g, null, V.edge + '66', 11); c.save(); c.translate(2, 4); P(c, g, null, 'rgba(255,255,255,.62)', 8); c.restore(); P(c, g, null, V.edge + '70', 6);
  });
  VIAL_MARK[id](c);
  // แสงบนแก้ว (อยู่ในตัวขวด)
  const hw = id === 'zoom' ? 118 : id === 'giant' ? 172 : id === 'tiny' ? 98 : 142, hy = id === 'zoom' ? -346 : V.top * 0.82;
  inside(c, g, () => { E(c, -hw, hy, hw * 0.13, hw * 0.34, 'rgba(255,255,255,.95)', id === 'zoom' ? 0.86 : 0.62); E(c, -hw * 1.2, hy + hw * 0.56, hw * 0.075, hw * 0.13, 'rgba(255,255,255,.9)', 0.3); E(c, hw * 1.16, V.top * 0.36, hw * 0.075, hw * 0.4, 'rgba(255,255,255,.36)', 0.3); R(c, -nw * 0.62, n1 - 10, 15, 46, 7, 'rgba(255,255,255,.85)'); });
  // ปากขวด + จุกไม้ก๊อก
  solid(c, `M${-cw} ${cy + 14} L${-cb} ${n0 + 22} H${cb} L${cw} ${cy + 14}Z`, ['#E9A878', '#CF8557', '#A9623C'], cy, n0 + 20, { w: 8, hi: 0.2 });
  for (const [a, b, r] of [[0.34, 0.5, 8], [-0.4, 0.72, 6], [-0.08, 0.56, 5]]) E(c, cw * a, cy + (n0 - cy) * b + 12, r, r * 0.8, 'rgba(124,62,36,.42)');
  P(c, oval(0, cy + 14, cw, 21), G(c, 0, cy - 6, 0, cy + 34, '#FFD3AA', '#EBAA7C')); P(c, oval(0, cy + 13, cw - 6, 16), null, 'rgba(255,240,220,.6)', 4);
  E(c, -22, cy + 13, 7, 4, 'rgba(150,84,52,.55)'); E(c, 20, cy + 11, 6, 3.6, 'rgba(150,84,52,.55)');
  const col = new Path2D(); col.roundRect(-nw - 26, n0, (nw + 26) * 2, 62, 31); solid(c, col, ['#FFFEF6', '#FFF1D9', '#E9C9B4'], n0, n0 + 62, { w: 9, hi: 0.95, lo: 0.24 });
  R(c, -nw - 8, n0 + 12, 44, 12, 6, 'rgba(255,255,255,.95)');
}
/** ขวดลอยเหนือหม้อ: ลอยขึ้นลงช้า ๆ เอียงนิด + แสงฟุ้งหลังขวด + ประกายวน · dy = ระยะก้นขวดเหนือปากหม้อ (หน่วยโลก) */
const floatA = (t, still, i) => (still ? 0 : t * 0.035 + i * 1.6), floatY = (D, a) => (D.rim[0] - D.rim[2]) * POT_K - 24 + Math.sin(a) * 4.2;
function vialAt(c, id, t, still, i, big, alpha = 1) {
  const a = floatA(t, still, i), k = sharp(c, 6), h = VIAL[id].h * VIAL_K;
  c.save(); c.translate(0, floatY(POTS[id], a)); c.rotate(Math.sin(a * 0.8 + 0.6) * 0.07); c.globalAlpha = alpha;
  stamp(c, big + 'vial:' + id, k, -32, -h - 6, 64, h + 10, (cc) => { cc.save(); cc.scale(VIAL_K, VIAL_K); drawVial(cc, id); cc.restore(); }); c.restore();
}
export const vialH = (id) => VIAL[id].h;
function floatVial(c, id, t, still, i = 0, big = '') {
  const D = POTS[id], h = VIAL[id].h * VIAL_K, a = floatA(t, still, i);
  c.save(); c.translate(0, floatY(D, a));
  c.globalAlpha = 0.5 + 0.12 * Math.sin(a * 1.3); c.fillStyle = rg(c, 0, -h * 0.45, 46, [0, `rgba(${D.glow},.8)`], [0.5, `rgba(${D.glow},.26)`], [1, `rgba(${D.glow},0)`]); c.fillRect(-48, -h * 0.45 - 48, 96, 96); c.globalAlpha = 1;
  c.restore(); vialAt(c, id, t, still, i, big); c.save(); c.translate(0, floatY(D, a));
  for (let j = 0; j < 3; j++) { const b = a * 0.9 + (j * TAU) / 3, v = 0.45 + 0.55 * Math.sin(a * 2.2 + j * 2); if (v > 0.06) { c.globalAlpha = v; put(c, 'dust' + (id === 'zoom' ? 0 : id === 'soap' ? 0 : 2), Math.cos(b) * 34, -h * 0.5 + Math.sin(b) * 26, 5.4 * (0.6 + v * 0.5)); } }
  c.globalAlpha = 1;
  c.restore();
}

// ── เห็ดลายจุด (พร็อบ) ─────────────────────────────────────────
const CAP = { purple: ['#E0C2FF', '#BC92F2', '#8F62CC'], pink: ['#FFB7D6', '#F583B0', '#C9558A'], green: ['#B8E2B8', '#86BE8E', '#56906A'], orange: ['#FFCBA8', '#FB9E78', '#CF6D50'], blue: ['#C4E2FF', '#8FC0F2', '#5E8FCC'] };
/** เห็ดหนึ่งดอก: h = สูงก้าน · w = ครึ่งความกว้างหมวก */
export function shroom(c, col, h, w) {
  const Q = CAP[col], ch = w * 0.92, y = -h;
  E(c, 0, 0, w * 0.76, 2.4, 'rgba(60,40,90,.2)');
  solid(c, `M${-w * 0.3} ${y + 2} C${-w * 0.32} ${y * 0.5} ${-w * 0.46} ${-h * 0.2} ${-w * 0.44} ${-2.6} Q${-w * 0.42} 1 ${-w * 0.2} 1 H${w * 0.2} Q${w * 0.42} 1 ${w * 0.44} ${-2.6} C${w * 0.46} ${-h * 0.2} ${w * 0.32} ${y * 0.5} ${w * 0.3} ${y + 2}Z`, ['#EBC8A8', '#FFF0D2', '#F6DAB4'], y, 1, { w: 1.6, lo: 0.16 });
  P(c, `M${w * 0.14} ${y + 2} C${w * 0.12} ${y * 0.5} ${w * 0.24} ${-h * 0.2} ${w * 0.2} 1 H${w * 0.2} Q${w * 0.42} 1 ${w * 0.44} ${-2.6} C${w * 0.46} ${-h * 0.2} ${w * 0.32} ${y * 0.5} ${w * 0.3} ${y + 2}Z`, 'rgba(206,140,110,.3)');
  E(c, 0, y + 1.6, w * 0.72, ch * 0.13, Q[2]); E(c, 0, y + 3.4, w * 0.34, 2.2, 'rgba(120,70,60,.24)');
  const cap = `M${-w} ${y - ch * 0.12} C${-w} ${y - ch * 0.66} ${-w * 0.5} ${y - ch} 0 ${y - ch} C${w * 0.5} ${y - ch} ${w} ${y - ch * 0.66} ${w} ${y - ch * 0.12} C${w} ${y + ch * 0.12} ${w * 0.6} ${y + ch * 0.06} 0 ${y - ch * 0.02} C${-w * 0.6} ${y + ch * 0.06} ${-w} ${y + ch * 0.12} ${-w} ${y - ch * 0.12}Z`;
  const p = solid(c, cap, Q, y - ch, y + ch * 0.1, { w: 2, hi: 0.6, lo: 0.2 });
  inside(c, p, () => {
    for (const [a, b, r] of [[0.02, 0.68, 0.23], [-0.76, 0.34, 0.16], [0.76, 0.32, 0.16], [-0.34, 0.2, 0.13], [-0.5, 0.86, 0.12], [0.52, 0.86, 0.12], [0.36, 0.28, 0.1]]) { E(c, a * w, y - b * ch + 0.7, r * w, r * w * 0.8, 'rgba(110,40,90,.18)'); E(c, a * w, y - b * ch, r * w, r * w * 0.8, '#FFF5DA'); }
    E(c, 0, y + ch * 0.06, w, ch * 0.16, 'rgba(90,30,90,.16)');
    E(c, -w * 0.4, y - ch * 0.76, w * 0.24, ch * 0.09, 'rgba(255,255,255,.6)', -0.42);
  });
}
// ข้างหม้อใบที่เท่าไร · ห่างกลางหม้อ · สี · สูงก้าน · ครึ่งหมวก — กลุ่มเล็ก ๆ คั่นระหว่างหม้อ ไม่บังลายหม้อ
export const SHROOMS = [
  [0, -94, 'purple', 9, 13], [0, -72, 'pink', 21, 16],
  [0, 87, 'green', 9, 12], [1, -112, 'purple', 19, 15], [1, -91, 'orange', 8, 11],
  [1, 97, 'blue', 24, 16], [2, -87, 'pink', 10, 13],
  [2, 79, 'green', 8, 11], [2, 99, 'orange', 17, 14], [3, -74, 'purple', 9, 12],
  [3, 74, 'pink', 20, 15], [3, 54, 'blue', 8, 11],
].map(([i, d, ...q]) => [POTIONS[i].x + d, ...q]);
const bend = SHROOMS.map(() => [0, 0]);   // [ยุบ, ความเร็ว] ของแต่ละดอก — แมวเดินผ่าน = หมวกเด้งดึ๋ง
/** แมวเดินผ่าน (x) เร็วพอ = เห็ดใกล้ ๆ เด้ง · เรียกทุกเฟรมที่ลานอยู่ในจอ */
export function stepShrooms(dt, at, moving) {
  const x = at - BREW_DX;
  SHROOMS.forEach(([sx], i) => {
    const b = bend[i];
    if (moving && Math.abs(x - sx) < 15 && Math.abs(b[0]) < 0.05 && Math.abs(b[1]) < 0.01) b[1] = 0.05;
    if (!b[0] && !b[1]) return;
    const n = Math.min(3, Math.ceil(dt)), h = dt / n;
    for (let q = 0; q < n; q++) { b[1] += (-b[0] * 0.09 - b[1] * 0.1) * h; b[0] += b[1] * h; }
    if (Math.abs(b[0]) < 0.002 && Math.abs(b[1]) < 0.002) b[0] = b[1] = 0;
  });
}

// ── พื้นลาน ────────────────────────────────────────────────────
/** กอหญ้า + ดอกไม้จิ๋วรอบโคนเห็ด */
function tuft(c, x, s, seed) {
  for (let i = -3; i <= 3; i++) { const a = i * 0.24 + (rnd(seed + i) - 0.5) * 0.2, h = (11 - Math.abs(i) * 1.6) * s * (0.8 + rnd(seed * 3 + i) * 0.4); c.save(); c.translate(x + i * 2.1 * s, 0.5); c.rotate(a); P(c, `M-1.5 0 Q-1.1 ${-h * 0.6} 0 ${-h} Q1.3 ${-h * 0.6} 1.5 0Z`, G(c, 0, -h, 0, 0, i % 2 ? '#B9E08F' : '#9AD28A', '#5FA36A')); c.restore(); }
}
const bloom = (c, x, y, r, col) => { P(c, `M${x} 0 Q${x + 1} ${y * 0.5} ${x} ${y}`, null, '#6FAE74', 1); for (let j = 0; j < 5; j++) { const a = (j * TAU) / 5 - 1.57; E(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.5, col, a); } E(c, x, y, r * 0.34, r * 0.34, '#FFD774'); };
/** แผ่นหินวงเวทใต้หม้อ (วางบนพื้นถนนขอบหลัง) */
function dais(c, id) {
  const D = POTS[id], w = D.rim[1] * POT_K * 1.5;
  E(c, 0, 5.4, w + 3, 7.8, 'rgba(70,40,100,.2)'); E(c, 0, 4, w, 7.6, '#A98BCB'); E(c, 0, 2, w, 7.4, G(c, -w, 0, w, 0, '#F1E4FB', '#DDC8F1', '#C6ACE2'));
  P(c, oval(0, 2, w * 0.86, 5.8), null, `rgba(${D.glow},.85)`, 1.5); P(c, oval(0, 2, w * 0.7, 4.4), null, 'rgba(255,255,255,.75)', 0.9);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; E(c, Math.cos(a) * w * 0.93, 2 + Math.sin(a) * 6.6, 1.7, 0.9, i % 2 ? '#FFE9A8' : '#FFFFFF'); }
}

const X0 = Math.min(...POTIONS.map((p) => p.x)) - 130, X1 = Math.max(...POTIONS.map((p) => p.x)) + 130;
/** ชั้นนิ่งทั้งลาน (แคชทีละหม้อ) + เห็ด — วาดหลังตัวน้อง */
export const drawBrewStill = zoneDraw(BREW_DX, (c, camX, vw) => brewStill(c, camX, vw)), drawBrewLive = zoneDraw(BREW_DX, (c, camX, vw, t, still) => brewLive(c, camX, vw, t, still)),
  drawBrewLights = zoneDraw(BREW_DX, (...a) => brewLights(...a));
function brewStill(c, camX, vw) {
  if (X1 < camX || X0 > camX + vw) return;
  for (const p of POTIONS) {
    if (p.x + 90 < camX || p.x - 90 > camX + vw) continue;
    c.save(); c.translate(p.x, GY);
    cached(c, 'brew:' + p.id, -90, -140, 180, 156, (cc) => { cc.lineJoin = cc.lineCap = 'round'; dais(cc, p.id); cc.save(); cc.translate(0, 1); cc.scale(POT_K, POT_K); drawPotStill(cc, p.id); cc.restore(); }, 3.4);
    c.restore();
  }
  SHROOMS.forEach(([x, col, h, w], i) => {
    if (x + 24 < camX || x - 24 > camX + vw) return;
    const b = bend[i][0], k = sharp(c, 3.4);
    c.save(); c.translate(x, GY + 1);
    if (b) c.scale(1 + b * 0.55, 1 - b);
    stamp(c, 'shroom:' + i, k, -w - 4, -h - w - 4, w * 2 + 8, h + w + 9, (cc) => { shroom(cc, col, h, w); });
    c.restore();
    if (i % 2 === 0 || h > 18) { c.save(); c.translate(x, GY + 1); cached(c, 'tuft:' + i, -26, -18, 52, 22, (cc) => { tuft(cc, -w * 0.8, 0.86, i + 3); tuft(cc, w * 0.86, 0.7, i + 9); if (h > 14) { bloom(cc, -w * 0.95, -9, 3, '#FFF6FB'); bloom(cc, w, -7, 2.6, '#FFC4DE'); } }, 3); c.restore(); }
  });
}
/** ชั้นที่ขยับ: น้ำเดือด ของลอย ขวด · still = ภาพนิ่ง (แผนที่หน้าแรก/ลดการเคลื่อนไหว) */
function brewLive(c, camX, vw, t, still = false) {
  POTIONS.forEach((p, i) => {
    if (p.x + 90 < camX || p.x - 90 > camX + vw) return;
    c.save(); c.translate(p.x, GY);
    c.save(); c.translate(0, 1); c.scale(POT_K, POT_K); boil(c, p.id, t + i * 33); rise(c, p.id, t + i * 71, still); c.restore();
    floatVial(c, p.id, t, still, i);
    c.restore();
  });
}
/** ไฟกลางคืน: น้ำยาเรืองแสง + ขวดเรืองแสง (glow ของ town-daylight.js · c อยู่ในพิกัดโลก) */
function brewLights(c, camX, vw, t, a, level, glow) {
  POTIONS.forEach((p, i) => {
    if (p.x + 150 < camX || p.x - 150 > camX + vw) return;
    const D = POTS[p.id], y = GY + D.inn[0] * POT_K, w = D.inn[1] * POT_K, v = a * (0.86 + 0.14 * Math.sin(t * 0.05 + i * 1.7)), top = GY + (D.rim[0] - D.rim[2]) * POT_K - 24 - VIAL[p.id].h * VIAL_K * 0.46;
    glow(c, p.x, y, w * 1.25, w * 0.42, D.glow, 0.95 * v); glow(c, p.x, y - 16, w * 1.9, 46, D.glow, 0.42 * v);
    glow(c, p.x, top, 44, 50, D.glow, 0.6 * v);
    if (level) { glow(c, p.x, top + 26, 96, 84, D.glow, (0.16 + 0.12 * level) * v); glow(c, p.x, GY + 9, w * 2.7, 17, D.glow, (0.3 + 0.2 * level) * v); }
    // ขวดเรืองแสง: วาดขวดซ้ำทับเงามืดของกลางคืน ลายบนขวดยังเห็นชัด
    c.save(); c.translate(p.x, GY); c.globalCompositeOperation = 'source-over'; vialAt(c, p.id, t, false, i, '', 0.82 * Math.min(1, v)); c.restore();
  });
}
/** ภาพในหน้าซื้อน้ำยา: หม้อใหญ่ + ขวดลอย (จุดศูนย์ = กลางฐานหม้อ · k = พิกเซลต่อหน่วยโลก) */
export function drawBrewShow(c, id, k, t, still) {
  c.save(); c.scale(k, k);
  cached(c, 'brewbig:' + id, -90, -140, 180, 156, (cc) => { cc.lineJoin = cc.lineCap = 'round'; dais(cc, id); cc.save(); cc.scale(POT_K, POT_K); drawPotStill(cc, id); cc.restore(); }, 6);
  c.save(); c.scale(POT_K, POT_K); boil(c, id, t); rise(c, id, t, still); c.restore();
  floatVial(c, id, t, still, 0, 'big');
  c.restore();
}
/** ความสูงทั้งภาพ (พื้น → จุกขวด) หน่วยโลก — หน้าซื้อใช้จัดขนาดให้พอดีกรอบ */
export const showH = (id) => -(POTS[id].rim[0] - POTS[id].rim[2]) * POT_K + 30 + VIAL[id].h * VIAL_K;
/** ไอคอนแผนที่เรือ */
export function drawBrewIcon(c) { c.save(); c.scale(0.38, 0.38); drawPotStill(c, 'zoom'); boil(c, 'zoom', 40); c.translate(0, -520); c.scale(0.5, 0.5); drawVial(c, 'zoom'); c.restore(); }
