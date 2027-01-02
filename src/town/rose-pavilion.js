// src/town/rose-pavilion.js
// ─────────────────────────────────────────────────────────────
// ศาลาแก้วกุหลาบ (ผู้ใช้ 24 ธ.ค. 2026 — ไฟล์ "ศาลาแก้วกุหลาบแห่งสวนฝัน" แทนซุ้มกุหลาบเดิม ใหญ่กว่าเดิม)
//   พิกัดในไฟล์ = พิกเซลของภาพแบบ (1774 × 887) ย่อด้วย ROSE.k · กลางศาลา = ROSE.ox · ฐานเสาหน้า = ROSE.oy
//   ยกเว้นแท่นหิน วาดเป็นหน่วยเมือง (0 = กลางศาลา) ให้ตรงกับพื้นที่น้องเดิน
//   ของที่อยู่ลึกกว่าน้องเลื่อนขึ้นจากแบบ (BACK / WING) — น้องเดินหน้าม้านั่งกับรั้ว แต่หลังเสาคู่หน้า
//   ชั้นภาพ: แท่น → ปีกซ้าย/ขวา → ในศาลา → โดมกับคาน → โคมแกว่ง → (น้อง) → เสาหน้ากับเถากุหลาบ
// ไม่มีเส้นขอบตัด: แยกชิ้นด้วยแสง/เงาในเนื้อ · ใบกับดอกทุกชิ้นงอกจากเถาหรือช่อ ไม่มีของลอย · ไม่ใช้ ctx.filter
// ─────────────────────────────────────────────────────────────
import { GY, ROSE, ROSE_Y } from './layout.js';
import { cached } from './world.js';
import { TAU, G, P, E, inside } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';
import { feather, blob } from './sala-bridge.js';
import { rose, bud, leaf as rawLeaf, vine, tiny, bush, hedge } from './rose-flora.js';

const { ox: CX, oy: OY, k: K, base: BASE, half: HALF, rise: RISE } = ROSE;
const BACK = -28, WING = { up: 52, s: 0.94, x: 257 };   // เลื่อนของหลังน้องขึ้น (พิกเซลแบบ) · ปีกข้างย่อนิดเดียวรอบกลางซุ้มโค้ง
const FRONT = GY + 11;                                  // ขอบหน้าแท่นหิน (หน่วยเมือง)

const warm = (a) => `rgba(140,78,50,${a})`, rosy = (a) => `rgba(180,58,96,${a})`, plum = (a) => `rgba(84,38,110,${a})`, white = (a) => `rgba(255,255,255,${a})`;
const CREAM = ['#FFFCF4', '#FFF2E1', '#F4DDC8'], POST = ['#E6CAB5', [0.2, '#FFF6E9'], [0.44, '#FFFDF7'], [0.74, '#FBEAD9'], '#DDBDA8'];
const GOLD = ['#FFEDB0', '#F5CD72', '#DDA24A'], GOLD_X = ['#CF9440', [0.2, '#F6CF76'], [0.42, '#FFF0BE'], [0.7, '#F2C567'], '#C88B38'];
const TUBE = ['#D29B4E', '#F0CC86', '#FFF5D6'], IVORY = ['#DDB38A', '#F7DFBF', '#FFFAEC'], PINK = ['#FFD3DC', '#F9A6B8', '#E9839C'];

// ── ตัวช่วย ───────────────────────────────────────────────────
const art = (c, fn) => { c.save(); c.translate(0, BASE); c.scale(K, K); c.translate(-CX, -OY); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); };
const pair = (c, fn) => { fn(c, 1); c.save(); c.translate(2 * CX, 0); c.scale(-1, 1); fn(c, -1); c.restore(); };
const fall = (c, x, y, w, h, a, col = warm) => { c.fillStyle = G(c, 0, y, 0, y + h, col(a), col(0)); c.fillRect(x, y, w, h); };
const side = (c, x, y, w, h, a, col = warm) => { c.fillStyle = G(c, x, 0, x + w, 0, col(a), col(0)); c.fillRect(Math.min(x, x + w), y, Math.abs(w), h); };
/** เงาบนของที่วาดแล้วเท่านั้น (ไม่เลอะช่องที่เห็นทะลุถึงฟ้า) */
const over = (c, fn) => { c.save(); c.globalCompositeOperation = 'source-atop'; fn(c); c.restore(); };
/** เส้นกลมนูน (ม้วนทอง ซี่โดม โครงหน้าต่าง): เข้มที่ขอบ → สว่างค่อนไปทางซ้ายบน */
function tube(c, d, w, [lo, mid, hi] = TUBE) {
  const p = typeof d === 'string' ? new Path2D(d) : d; c.save(); c.lineCap = c.lineJoin = 'round';
  P(c, p, null, lo, w); c.translate(-w * 0.05, -w * 0.07); P(c, p, null, mid, w * 0.74);
  c.translate(-w * 0.07, -w * 0.09); c.globalAlpha *= 0.55; P(c, p, null, hi, w * 0.46); c.globalAlpha /= 0.55; P(c, p, null, hi, w * 0.24); c.restore();
}
/** ลูกกลม (หัวเสารั้ว มุก) */
function ball(c, x, y, r, cols = ['#FFFFFB', '#FFF0DC', '#E3C3AC']) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, cols[0]); g.addColorStop(0.55, cols[1]); g.addColorStop(1, cols[2]);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); E(c, x - r * 0.36, y - r * 0.42, r * 0.24, r * 0.17, white(0.85), -0.6);
}
const pillar = (c, x, y, w, h, r = 0) => solid(c, box(x, y, w, h, r), POST, y, y + h, { across: [x, x + w], hi: 0, lo: 0, w: 2 });
const slab = (c, x, y, w, h, r = 4, cols = CREAM) => solid(c, box(x, y, w, h, r), cols, y, y + h, { hi: 0.9, lo: 0.34, w: Math.min(6, h * 0.36), ink: warm });
const goldRing = (c, x, y, w, h, r = 4) => { const p = solid(c, box(x, y, w, h, r), GOLD_X, y, y + h, { across: [x, x + w], hi: 0, lo: 0 }); inside(c, p, () => { fall(c, x, y + h * 0.5, w, -h * 0.5, 0, white); c.fillStyle = G(c, 0, y, 0, y + h, white(0.5), [0.3, white(0.06)], [0.55, warm(0)], warm(0.34)); c.fillRect(x, y, w, h); }); };
const LEAF = 0.68;   // ขนาดใบเทียบกับภาพแบบ (ผู้ใช้ 24 ธ.ค. 2026 "ลดขนาดใบหน่อย")
const leaf = (c, x, y, deg, len, tone) => rawLeaf(c, x, y, deg, len * LEAF, tone);
const leaves = (c, list) => { for (const q of list) leaf(c, ...q); };
/** ช่อ: ใบก่อน แล้วดอก · ใบเล็กลงแล้วเลื่อนโคนออกหาขอบดอก แต่โคนยังอยู่ใต้ดอกเสมอ (ไม่มีใบลอย) */
function posy(c, green, blooms) {
  for (const [x, y, deg, len, tone] of green) {
    const a = (deg * Math.PI) / 180, held = (d) => blooms.some(([bx, by, r]) => Math.hypot(x + Math.cos(a) * d - bx, y + Math.sin(a) * d - by) < r * 0.8);
    let d = len * (1 - LEAF) * 0.8; while (d > 0 && !held(d)) d -= 1; leaf(c, x + Math.cos(a) * Math.max(0, d), y + Math.sin(a) * Math.max(0, d), deg, len, tone);
  }
  for (const [x, y, r, k, a = 0] of blooms) rose(c, x, y, r, k, a);
}

// ── แท่นหิน (หน่วยเมือง · 0 = กลางศาลา) ─────────────────────────────
function platform(c) {
  const b = ROSE_Y - 13, f = FRONT - 2, m = 182, h = HALF;
  // เงาใต้ขอบแท่นบนถนน
  c.fillStyle = G(c, 0, f + RISE - 1, 0, f + RISE + 9, plum(0.26), plum(0)); c.beginPath(); c.roundRect(-h, f + RISE - 3, h * 2, 12, 6); c.fill();
  c.fillStyle = G(c, 0, FRONT + RISE - 1, 0, FRONT + RISE + 8, plum(0.16), plum(0)); c.beginPath(); c.roundRect(-m, FRONT + RISE - 3, m * 2, 11, 5); c.fill();
  // ผิวบน: แผ่นหินครีมชมพู แนวยาวลู่เข้าหากลางตามระยะ
  const top = new Path2D(`M${-h + 9} ${b} H${h - 9} L${h} ${f + 1} H${m} V${FRONT + 1} H${-m} V${f + 1} H${-h}Z`);
  c.fillStyle = G(c, 0, b, 0, FRONT, '#F1CDC9', [0.3, '#FBE1DA'], [0.75, '#FFEEE6'], '#FFF3EC'); c.fill(top);
  inside(c, top, () => {
    c.lineCap = 'butt';
    const row = [b, b + 9, b + 20, FRONT + 1];
    for (let r = 0; r < 3; r++) {
      if (r) { P(c, `M${-h} ${row[r]} H${h}`, null, 'rgba(208,132,134,.36)', 0.9); P(c, `M${-h} ${row[r] + 0.95} H${h}`, null, white(0.6), 0.8); }
      for (let i = -7; i <= 7; i++) { const x = (i + (r % 2) * 0.5) * 57, q = (y) => x * (0.975 + (0.025 * (y - b)) / (FRONT - b)); P(c, `M${q(row[r])} ${row[r]} L${q(row[r + 1])} ${row[r + 1]}`, null, 'rgba(208,132,134,.32)', 0.9); P(c, `M${q(row[r]) + 0.9} ${row[r]} L${q(row[r + 1]) + 0.9} ${row[r + 1]}`, null, white(0.5), 0.7); }
    }
    // แดดนุ่มกลางลาน + เงาเสาหน้า (ตัวเสาอยู่ในชั้นหน้าน้อง)
    blob(c, 30, ROSE_Y + 6, 190, 20, (a) => `rgba(255,252,236,${a})`, 0.6);
    for (const d of [-1, 1]) blob(c, d * 151.4 + 5, FRONT - 6, 36, 6.4, plum, 0.36);
  });
  // หน้าแท่น: แผ่นข้างสองฝั่ง → แผ่นกลางยื่นออกมา
  const face = (x0, x1, y, r, joints) => {
    const p = solid(c, box(x0, y, x1 - x0, RISE, r), ['#FAD3D2', '#F2B9BE', '#E39DA9'], y, y + RISE, { hi: 0, lo: 0.3, w: 3, ink: rosy });
    inside(c, p, () => {
      c.fillStyle = '#FFF4EE'; c.fillRect(x0, y, x1 - x0, 1.5); fall(c, x0, y + 1.5, x1 - x0, 3, 0.5, white);
      for (const x of joints) { c.fillStyle = rosy(0.3); c.fillRect(x, y + 1, 0.9, RISE); c.fillStyle = white(0.45); c.fillRect(x + 0.9, y + 1.5, 0.9, RISE - 2); }
    });
  };
  for (const d of [-1, 1]) {
    const x0 = d < 0 ? -h : m - 2, x1 = d < 0 ? -m + 2 : h;
    face(x0, x1, f, d < 0 ? [2, 0, 0, 3.5] : [0, 2, 3.5, 0], [234, 292, 340].map((x) => x * d));
    side(c, d * m, f, d * 7, RISE, 0.24, rosy);
  }
  face(-m, m, FRONT, [2, 2, 3, 3], [-122, -61, 0, 61, 122]);
  // กลีบร่วงบนพื้น
  for (const [x, y, a, k] of [[-120, 329, 0.2, 0], [-101, 335, -0.3, 1], [-92, 324, 0.5, 0], [86, 334, 0.1, 1], [109, 332, -0.2, 0], [96, 322, 0.3, 0], [201, 331, 0.3, 1], [-198, 333, -0.2, 0], [-262, 327, 0.4, 1], [272, 325, -0.4, 0], [34, 337, 0.5, 0], [-40, 336, -0.1, 1]]) petalAt(c, x, y, 4.2, a, k);
}
/** กลีบกุหลาบหนึ่งกลีบ (หน่วยเมือง) */
function petalAt(c, x, y, r, rot, k, flat = 0.55) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r * flat);
  if (flat < 0.6) { c.fillStyle = 'rgba(176,86,104,.26)'; c.beginPath(); c.ellipse(0.1, 0.34, 1, 0.8, 0, 0, TAU); c.fill(); }
  P(c, 'M-1 .1 C-.9 -.8 -.1 -1 .5 -.78 C1.1 -.5 1.1 .4 .6 .72 C0 1 -.9 .9 -1 .1Z', k ? '#FFC3D0' : '#F98FAE'); P(c, 'M-.7 -.1 C-.5 -.6 .1 -.7 .5 -.5 C.2 -.3 -.3 -.2 -.7 -.1Z', white(0.55));
  c.restore();
}

// ── ปีกข้าง: พุ่มไม้ ซุ้มโค้งกุหลาบ แปลงดอก รั้ว (วาดฝั่งซ้าย ฝั่งขวา = กลับด้าน) ────────
const wingArt = (c, d) => art(c, () => {
  if (d > 0) { c.translate(2 * CX, 0); c.scale(-1, 1); }
  c.translate(WING.x, OY - WING.up); c.scale(WING.s, WING.s); c.translate(-WING.x, -OY); wing(c);
});
const hoop = (r, ry = r, sy = 610) => `M${257 - r} 768 V${sy} A${r} ${ry} 0 0 1 ${257 + r} ${sy} V768`;
function fence(c, a, b) {
  const m = (a + b) / 2, w = (b - a) / 2 - 8, s = w / 40;
  tube(c, `M${a + 8} 737 Q${m} 713 ${b - 8} 737`, 10, IVORY);
  c.save(); c.translate(m, 771); c.scale(s, 1);
  for (const f of [-1, 1]) { c.save(); c.scale(f, 1); tube(c, 'M0 0 C5 -12 21 -14 20 -26 C19 -36 6 -37 5 -28 C5 -23 11 -22 12 -27', 5, IVORY); tube(c, 'M7 1 C24 -1 34 -13 30 -31', 5, IVORY); tube(c, 'M38 1 C29 0 24 -7 28 -13', 5, IVORY); c.restore(); }
  c.restore();
  slab(c, a, 768, b - a, 17, 2); ball(c, m, 717, 8.5);
}
function fencePost(c, x) {
  over(c, () => side(c, x + 10, 728, 12, 52, 0.22));
  pillar(c, x - 11, 722, 22, 60); solid(c, box(x - 5, 733, 10, 38, 5), ['#F2DAC6', '#FFF6EA'], 733, 771, { hi: 0, lo: 0 }); over(c, () => fall(c, x - 11, 725, 22, 10, 0.24));
  slab(c, x - 15, 777, 30, 13, 3); slab(c, x - 16, 714, 32, 12, 5); ball(c, x, 702, 13.5);
}
function wing(c) {
  bush(c, 92, 706, 52, 60, 778, 3); bush(c, 420, 676, 45, 66, 778, 5);
  for (const [x, y, r, k] of [[84, 676, 9, 0], [83, 703, 8, 1], [60, 690, 6, 0], [401, 642, 8, 0], [428, 630, 10, 1], [444, 654, 7, 0], [416, 657, 7, 1]]) tiny(c, x, y, r, k ? '#FFD3DA' : '#FFF6E6', '#F5B94E', x);
  // ซุ้มหลัง (ลึกเข้าไป อยู่ในเงา) → ระแนง → กรอบยอดแหลม → ซุ้มหน้า
  tube(c, hoop(103, 100, 606), 17, ['#CFA68C', '#EBD0BA', '#F8E6D6']);
  const open = new Path2D(hoop(74, 74)), ogee = 'M212 790 V646 C212 606 238 590 257 560 C276 590 302 606 302 646 V790';
  inside(c, open, () => {
    const ring = new Path2D(); ring.rect(150, 480, 220, 320); ring.addPath(new Path2D(ogee + 'Z'));
    c.save(); c.clip(ring, 'evenodd');
    for (let i = -7; i <= 7; i++) for (const f of [-1, 1]) tube(c, `M${257 + i * 31 - f * 150} 500 L${257 + i * 31 + f * 150} 800`, 5.4, ['#CC9A66', '#E9C598', '#FBE8CC']);
    c.restore(); tube(c, ogee, 6.4, ['#C9955E', '#EBC797', '#FFF0D4']);
    c.fillStyle = G(c, 0, 520, 0, 590, warm(0.28), warm(0)); c.globalCompositeOperation = 'source-atop'; c.fillRect(170, 500, 180, 90);
  });
  tube(c, hoop(83), 20, ['#DDB9A2', '#FFF1E1', '#FFFEFA']);
  // เถารอบซุ้ม: ใบแตกออกสองข้างของเส้นโค้งตลอดแนว
  vine(c, 'M147 776 C150 720 138 660 152 604 C164 556 204 517 257 514 C310 517 348 552 360 600 C368 640 362 690 364 730', 6);
  const at = (deg) => [257 + 97 * Math.cos((deg * Math.PI) / 180), 608 + 95 * Math.sin((deg * Math.PI) / 180)];
  for (let i = 0; i < 27; i++) {
    const deg = -184 + i * 7.3, t = i % 2; if (deg > -112 && deg < -68) continue; const [x, y] = at(deg); leaf(c, x, y, deg - 46 + (i % 3) * 8, 28 + (i % 3) * 4, t); leaf(c, x, y, deg + 44 - (i % 2) * 14, 27 + (i % 2) * 5, 1 + (i % 2)); if (i % 3 === 0) leaf(c, x, y, deg + 160, 24, 2);
  }
  leaves(c, [[150, 640, 196, 30, 1], [150, 652, -22, 24, 2], [146, 690, 150, 30, 0], [148, 700, 34, 26, 2], [146, 716, 200, 28, 1], [363, 640, -20, 24, 1], [364, 664, 30, 26, 0], [363, 700, -30, 26, 1], [363, 690, 160, 20, 2]]);
  // ยอดทอง + ช่อยอดซุ้ม
  solid(c, 'M250 450 C258 461 267 470 267 482 C267 496 233 496 233 482 C233 470 242 461 250 450Z', GOLD, 450, 494, { hi: 0.4, lo: 0.4, w: 5, ink: warm });
  posy(c, [[230, 500, -150, 40, 0], [224, 516, 178, 40, 1], [214, 526, 146, 34, 2], [236, 520, 112, 38, 1], [256, 524, 88, 38, 0], [272, 520, 58, 38, 1], [284, 508, -34, 40, 0], [292, 512, 4, 38, 1], [262, 490, -62, 38, 1], [240, 490, -116, 36, 1], [300, 514, 40, 30, 2]],
    [[207, 520, 20, 'cream', 0.4], [289, 508, 15, 'peach', 1], [246, 503, 31, 'pink', 0.2]]);
  posy(c, [[340, 536, -36, 30, 0], [342, 542, 52, 30, 1], [334, 540, 120, 26, 2]], [[339, 536, 17, 'blush', 0.6]]);
  bud(c, 160, 566, 8, 'pink', -1);
  posy(c, [[166, 542, -140, 30, 0], [164, 546, 172, 30, 1], [172, 540, -70, 26, 1]], [[168, 545, 14, 'blush', 0.2]]);
  posy(c, [[150, 586, 172, 36, 0], [152, 594, 128, 34, 1], [160, 596, 62, 32, 2], [148, 578, -146, 32, 1]], [[152, 588, 22, 'pink', 0.9]]);
  bud(c, 131, 612, 7, 'blush', -1); bud(c, 158, 662, 9, 'blush', 0.7); bud(c, 374, 654, 7.5, 'pink', 0.9);
  // เถาอ่อนไต่ในซุ้ม
  vine(c, 'M236 700 C228 672 240 654 226 632', 4); leaves(c, [[234, 662, 10, 26, 0], [232, 668, 190, 22, 1], [228, 640, 200, 22, 0], [294, 700, -120, 34, 1], [296, 690, -60, 24, 0], [292, 696, -160, 28, 0]]); bud(c, 226, 636, 10, 'peach', -0.4);
  // ช่อระหว่างซุ้มกับรั้วใน
  posy(c, [[380, 676, -150, 30, 0], [396, 690, 170, 30, 1], [410, 706, 140, 34, 2], [434, 706, 70, 34, 1], [450, 694, 6, 36, 0], [440, 684, -46, 32, 1], [392, 662, -50, 26, 0], [420, 712, 104, 34, 2], [462, 712, 40, 28, 2], [394, 712, 120, 30, 2]],
    [[377, 672, 17, 'peach', 0.3], [400, 698, 15, 'blush', 0.8], [434, 694, 24, 'pink', 0.5]]);
  posy(c, [[122, 688, 168, 34, 1], [124, 694, 112, 34, 2], [132, 694, 46, 30, 1], [118, 676, -130, 28, 0]], [[125, 683, 20, 'blush', 0.1]]);
  // แปลงหน้าซุ้ม
  slab(c, 158, 774, 200, 16, 4, ['#FFE9E2', '#F9D3CE', '#E9B0B2']); over(c, () => fall(c, 158, 774, 200, 7, 0.3, plum));
  posy(c, [[236, 690, -150, 32, 1], [240, 690, -28, 34, 0]], [[236, 680, 20, 'pink', 1.1]]);
  hedge(c, 160, 356, 778, 62, 4, 18);
  posy(c, [[196, 738, -150, 32, 0], [200, 752, 150, 30, 1], [232, 752, 100, 30, 2], [286, 712, -30, 38, 0], [226, 706, -160, 36, 0], [276, 752, 84, 30, 1], [322, 744, 20, 34, 0], [312, 722, -52, 34, 1], [330, 756, 60, 26, 2], [182, 742, 190, 28, 1]],
    [[180, 737, 16, 'peach', 0.7], [337, 737, 13, 'cream', 0.2], [215, 742, 23, 'pink', 0.2], [300, 741, 23, 'pink', 0.8], [256, 719, 30, 'cream', 0.5]]);
  for (const [x, y, r, a] of [[187, 763, 10, 0.2], [259, 768, 10, 0.7], [277, 756, 11, 0], [325, 763, 10, 0.4], [236, 770, 8, 0.9]]) tiny(c, x, y, r, '#FFF9EC', '#F3A95C', a);
  // รั้วสองช่อง
  fence(c, 41, 149); fence(c, 365, 468); for (const x of [41, 149, 365, 468]) fencePost(c, x);
}

// ── ในศาลา: กำแพงเตี้ย โครงหน้าต่างทอง แปลงดอก เสาหลัง ม้านั่ง ────────────────
const IRON = ['#D3A468', '#F0D3A4', '#FFF6E0'];
function inner(c) {
  c.save(); c.translate(0, BACK);
  // กำแพงหินเตี้ยหลังม้านั่ง (สองชั้น) ทอดเงาบนพื้น
  blob(c, CX, 768, 330, 16, plum, 0.2);
  solid(c, box(586, 742, 602, 26, [0, 0, 4, 4]), ['#F6CDCB', '#EDB4B9', '#DC99A5'], 742, 768, { hi: 0, lo: 0.34, w: 5, ink: rosy }); for (let x = 636; x < 1180; x += 78) { c.fillStyle = rosy(0.24); c.fillRect(x, 744, 2, 23); c.fillStyle = white(0.4); c.fillRect(x + 2, 744, 2, 22); }
  slab(c, 580, 728, 614, 15, 5, ['#FFF3EC', '#FCDFD8', '#F0C1BE']); fall(c, 586, 743, 602, 7, 0.24, rosy);
  // กระจกบาง ๆ ในหน้าต่างข้าง
  pair(c, () => {
    const pane = new Path2D('M623 730 V528 C623 500 640 487 664 487 C688 487 705 500 705 528 V730Z');
    c.fillStyle = G(c, 623, 487, 705, 730, 'rgba(214,246,240,.5)', 'rgba(255,236,244,.34)'); c.fill(pane); inside(c, pane, () => { for (const [x, w] of [[668, 20], [700, 8]]) P(c, `M${x} 480 h${w} l-90 260 h${-w}Z`, white(0.4)); });
    tube(c, 'M664 490 V722', 5, IRON); tube(c, 'M625 566 C625 540 642 528 664 526 C686 528 703 540 703 566', 5, IRON); tube(c, 'M640 505 L664 527 L688 505', 4, IRON);
    tube(c, 'M623 722 V528 C623 500 640 487 664 487 C688 487 705 500 705 528 V722', 8, IRON);
    // โค้งครึ่งข้างเสา → โค้งใหญ่กลาง
    tube(c, 'M722 538 C756 530 788 550 800 584', 5, IRON); tube(c, 'M764 508 C770 521 784 530 800 532', 4.4, IRON); tube(c, 'M722 566 C726 526 758 500 802 498', 7, IRON);
  });
  tube(c, 'M800 566 C804 512 838 478 887 476 C936 478 970 512 974 566', 5.4, IRON);
  tube(c, 'M800 720 V524 C800 482 838 453 887 453 C936 453 974 482 974 524 V720', 8.5, IRON);
  leaves(c, [[887, 504, 90, 38, 1], [880, 500, 158, 36, 0], [894, 500, 22, 36, 0], [884, 504, 124, 30, 2], [890, 504, 56, 30, 1]]); rose(c, 887, 497, 20, 'pink', 0.4);
  // เสาทองบางสองต้น หัวเสาบานรับคาน
  pair(c, () => { pillar(c, 711, 470, 18, 262); solid(c, 'M698 408 H742 C740 442 730 452 730 470 H710 C710 452 700 442 698 408Z', ['#E0B476', [0.3, '#F8DDAE'], [0.5, '#FFF1D2'], '#D6A262'], 0, 0, { across: [698, 742], hi: 0, lo: 0 }); goldRing(c, 706, 466, 28, 9, 4); goldRing(c, 706, 720, 28, 10, 3); });
  // แปลงดอกสองข้างม้านั่ง
  pair(c, () => {
    hedge(c, 594, 742, 732, 58, 7, 17.5); vine(c, 'M612 690 C604 664 616 648 604 632', 4); leaves(c, [[606, 640, -146, 26, 0], [606, 644, -30, 28, 0], [610, 662, 196, 28, 1], [610, 668, -10, 26, 1]]);
    posy(c, [[656, 672, -120, 34, 0], [686, 676, -56, 36, 0], [634, 690, -160, 30, 1], [712, 690, -20, 34, 0], [700, 706, 40, 28, 1], [664, 706, 96, 28, 2], [640, 704, 130, 26, 2]],
      [[633, 692, 16, 'peach', 0.3], [716, 688, 14, 'blush', 0.6], [700, 697, 17, 'cream', 1], [661, 679, 23, 'pink', 0.4], [676, 703, 13, 'peach', 0.2]]);
    for (const [x, y, r, k] of [[607, 708, 11, 1], [648, 716, 8, 0], [724, 712, 9, 1]]) tiny(c, x, y, r, k ? '#FFC2D2' : '#FFF9EC', '#F3A95C', x);
  });
  // เสาหลัง (อยู่ในเงาคาน)
  pair(c, () => {
    pillar(c, 562, 410, 34, 344); over(c, () => { fall(c, 562, 410, 34, 90, 0.4); side(c, 562, 410, 34, 344, 0.24); });
    for (const x of [571, 580, 588]) { c.fillStyle = warm(0.16); c.fillRect(x, 430, 2.4, 316); }
    slab(c, 557, 742, 44, 12, 5); goldRing(c, 553, 752, 52, 20, 5);
  });
  c.restore();
  bench(c);
}

/** ม้านั่งชมพูหัวใจทอง มุมกุหลาบ (ตามแบบ เลื่อนขึ้นให้ขาอยู่ระดับเท้าน้อง) */
function bench(c) {
  c.save(); c.translate(0, BACK);
  blob(c, CX, 777, 176, 13, plum, 0.36);
  pair(c, () => { solid(c, box(764, 738, 17, 32, 5), ['#E58A9F', '#CF6F88'], 738, 770, { hi: 0.1, lo: 0.3, w: 4, ink: rosy }); });
  // ช่องหลังพนัก + แผ่นพนักครีมมีหัวใจ
  const crest = 'M778 660 V640 C800 640 822 628 844 614 C862 604 878 610 887 620 C896 610 912 604 930 614 C952 628 974 640 996 640 V660Z';
  solid(c, crest, ['#FFFAF0', '#FFEFDC'], 606, 660, { hi: 0.2, lo: 0.2, w: 4, ink: warm });
  for (const [y, h] of [[650, 13], [668, 13], [686, 13], [703, 12]]) { fall(c, 782, y + h - 1, 210, 6, 0.42); slab(c, 779, y, 216, h, 3); }
  // ราวพนักชมพูโค้ง
  tube(c, 'M776 638 C800 646 822 632 844 616 C862 604 880 610 887 622 C894 610 912 604 930 616 C952 632 974 646 998 638', 17, ['#E27F99', '#FBAFBE', '#FFDDE2']);
  pair(c, () => { solid(c, box(766, 632, 18, 92, 5), ['#E4859E', [0.35, '#FFC9D2'], [0.6, '#FBB0BE'], '#DD7B95'], 632, 724, { across: [766, 784], hi: 0, lo: 0 }); });
  solid(c, 'M887 662 C872 650 863 640 867 629 C871 619 883 620 887 628 C891 620 903 619 907 629 C911 640 902 650 887 662Z', GOLD, 620, 662, { hi: 0.8, lo: 0.44, w: 6, ink: warm }); E(c, 877, 632, 4.4, 3, white(0.8), -0.6);
  // ที่นั่ง
  const seat = solid(c, box(755, 712, 264, 27, 8), ['#FFF8EC', '#FFFDF6', '#FBE7D2'], 712, 739, { hi: 0.6, lo: 0.24, w: 5, ink: warm });
  inside(c, seat, () => { fall(c, 755, 712, 264, 9, 0.24); c.fillStyle = warm(0.26); c.fillRect(755, 723, 264, 1.6); c.fillStyle = white(0.9); c.fillRect(755, 724.6, 264, 1.8); });
  slab(c, 768, 738, 238, 10, 3, ['#F8AABB', '#EF8CA3', '#D86E8B']); fall(c, 768, 738, 238, 5, 0.24, rosy);
  // ขาหน้ากับที่วางแขนม้วน + กุหลาบมุมพนัก
  pair(c, () => {
    solid(c, 'M742 700 C756 706 760 716 757 730 C754 746 756 758 762 768 C765 776 760 780 752 780 H742 C735 780 734 774 737 768 C744 754 740 738 738 724 C737 714 738 706 742 700Z', ['#E98DA4', [0.4, '#FFC6D0'], [0.7, '#F9A9B9'], '#DD7A94'], 0, 0, { across: [735, 763], hi: 0, lo: 0 });
    solid(c, 'M778 700 C770 686 756 679 744 683 C730 688 729 706 740 711 C750 714 758 706 754 698 C762 698 768 704 772 712Z', ['#FFD5DC', '#FBB2C0', '#EC8CA2'], 680, 714, { hi: 0.7, lo: 0.3, w: 5, ink: rosy }); P(c, 'M738 700 C738 692 748 690 750 697 C750 702 744 702 744 698', null, rosy(0.4), 2.4);
    rose(c, 775, 629, 19, 'blush', 0.5);
  });
  c.restore();
}

// ── โดมแก้ว หัวบัว ม้วนทอง ช่อยอด ───────────────────────────────────
const DOME = { y: 374, a: 392, h: 236 };
const half = (a) => { const p = new Path2D(); p.ellipse(CX, DOME.y, a, DOME.h, 0, Math.PI, TAU); return p; };
const RIBS = [322, 212, 130];
function dome(c) {
  const glass = half(DOME.a); glass.closePath();
  c.fillStyle = G(c, 0, DOME.y - DOME.h, 0, DOME.y, 'rgba(158,230,222,.84)', [0.5, 'rgba(176,236,230,.72)'], 'rgba(214,244,240,.66)'); c.fill(glass);
  inside(c, glass, () => {
    // ช่องแก้วสลับสี: ชมพูไลแลคจากด้านล่าง ↔ มิ้นต์
    for (const f of [-1, 1]) for (const [a, b] of [[DOME.a + 6, RIBS[0]], [RIBS[1], RIBS[2]]]) {
      const p = new Path2D(); p.ellipse(CX, DOME.y, a, DOME.h, 0, f < 0 ? Math.PI : TAU, 1.5 * Math.PI, f > 0); p.ellipse(CX, DOME.y, b, DOME.h, 0, 1.5 * Math.PI, f < 0 ? Math.PI : TAU, f < 0); p.closePath();
      c.fillStyle = G(c, 0, 176, 0, DOME.y, 'rgba(244,196,232,0)', [0.4, 'rgba(242,198,234,.62)'], 'rgba(252,214,236,.86)'); c.fill(p);
    }
    // ขอบบนสว่างใส · ด้านในโดมฝั่งไกลเข้มขึ้นนิดเดียว ให้เห็นว่าโค้ง
    feather(c, half(DOME.a - 4), (a) => `rgba(70,160,168,${a})`, 0.4, 70, 9);
    // วงแหวนกระจกแนวนอน (โค้งตามโดม)
    for (const [y, a] of [[205, 0.62], [286, 0.7]]) P(c, `M480 ${y - 12} Q887 ${y + 22} 1294 ${y - 12}`, null, white(a), 3);
    // แสงสะท้อนเฉียงในแต่ละช่อง
    const shine = (x, y, w, len, a) => P(c, `M${x} ${y} l${w} 0 l${-len * 0.78} ${len} l${-w} 0Z`, G(c, 0, y, 0, y + len, white(a), [0.7, white(a * 0.6)], white(0)));
    for (const [x, y, w, len, a] of [[716, 176, 34, 170, 0.62], [762, 176, 10, 190, 0.5], [650, 206, 9, 120, 0.4], [868, 196, 30, 176, 0.58], [840, 190, 8, 150, 0.46], [1010, 186, 34, 190, 0.6], [1052, 186, 10, 180, 0.48], [1140, 214, 24, 130, 0.5], [1212, 262, 9, 90, 0.42], [566, 262, 12, 90, 0.4]]) shine(x, y, w, len, a);
    // เงาคานกับแสงอุ่นก้นโดม
    c.fillStyle = G(c, 0, 316, 0, DOME.y, 'rgba(255,240,214,0)', 'rgba(255,236,212,.62)'); c.fillRect(480, 316, 814, 60);
  });
  for (const f of [-1, 1]) { E(c, CX + f * 203, 214, 21, 6.4, white(0.78), f * 0.72); E(c, CX + f * 223, 235, 5, 3.6, white(0.78), f * 0.8); }
  // ซี่โดมครีมทอง
  tube(c, `M${CX} ${DOME.y - DOME.h} V${DOME.y}`, 12); for (const a of RIBS) tube(c, half(a), 13); tube(c, half(DOME.a), 17);
}
function crown(c) {
  // ฝาทองครีมครอบยอดโดม — ซี่ทุกซี่จบใต้ฝานี้
  over(c, () => { c.translate(0, 6); feather(c, 'M728 168 Q887 204 1046 168', (a) => `rgba(60,130,140,${a})`, 0.42, 26, 8); });
  const cap = solid(c, 'M719 166 C775 138 830 128 887 128 C944 128 999 138 1055 166 Q887 204 719 166Z', ['#FFF6DC', '#FBE3B4', '#EBC07A'], 128, 188, { hi: 0.7, lo: 0.3, w: 6, ink: warm });
  inside(c, cap, () => { for (const x of [-104, -66, 66, 104]) P(c, `M${CX + x * 0.5} 124 Q${CX + x * 0.86} 146 ${CX + x} 196`, null, warm(0.2), 2.6); });
  tube(c, 'M724 167 Q887 204 1050 167', 9);
  pair(c, () => {
    tube(c, 'M834 141 C800 124 756 144 726 146 C700 147 691 128 706 121 C719 117 726 130 714 136', 12);
    tube(c, 'M850 122 C846 90 812 70 784 82 C760 94 764 124 786 124 C802 122 802 102 788 104', 13);
  });
  // กลีบบัวชมพู → มุกครีม → ยอดทอง → กลีบทองหน้า
  pair(c, () => {
    const p = solid(c, 'M880 94 C846 92 826 74 820 49 C848 46 874 58 884 82Z', ['#FFC9D5', '#F896AF', '#E57894'], 46, 94, { hi: 0.7, lo: 0.36, w: 7, ink: rosy });
    inside(c, p, () => P(c, 'M826 54 C846 60 864 72 878 90', null, rosy(0.26), 3));
  });
  const g = c.createRadialGradient(874, 52, 4, 887, 60, 34); g.addColorStop(0, '#FFFFFB'); g.addColorStop(0.5, '#FFEDE2'); g.addColorStop(1, '#F0BFBE'); P(c, 'M887 26 C912 32 922 52 914 74 C908 90 900 94 887 94 C874 94 866 90 860 74 C852 52 862 32 887 26Z', g); E(c, 872, 50, 5, 11, white(0.8), 0.3);
  solid(c, 'M887 9 C891 18 900 23 904 31 C908 41 898 45 887 45 C876 45 866 41 870 31 C874 23 883 18 887 9Z', GOLD, 9, 45, { hi: 0.8, lo: 0.36, w: 5, ink: warm }); goldRing(c, 844, 88, 86, 11, 5);
  solid(c, 'M887 60 C900 70 906 82 904 94 H870 C868 82 874 70 887 60Z', GOLD, 60, 94, { hi: 0.8, lo: 0.4, w: 5, ink: warm });
  posy(c, [[830, 112, -146, 44, 0], [806, 134, 168, 46, 1], [820, 156, 156, 44, 0], [836, 164, 118, 40, 1], [858, 166, 92, 36, 0], [886, 160, 96, 40, 2], [908, 160, 66, 42, 0], [934, 152, 40, 48, 1], [968, 146, 26, 46, 1], [950, 116, -40, 48, 0], [958, 128, -8, 46, 1], [980, 140, 4, 36, 0], [818, 118, 190, 40, 2], [812, 148, 128, 38, 2], [944, 148, 72, 38, 2], [874, 164, 122, 34, 1]],
    [[838, 107, 11, 'blush', 0.2], [800, 131, 19, 'peach', 0.4], [968, 139, 22, 'peach', 0.9], [844, 147, 28, 'cream', 0.3], [898, 120, 45, 'pink', 0.15]]);
}

// ── ผ้าระบาย คานครีม ตราหน้า ค้ำยัน ช่อมุมคาน ────────────────────────────
const DROPS = [586, 660, 770, 887, 1004, 1114, 1188];
function valance(c) {
  for (let i = 1; i < DROPS.length; i++) {
    const a = DROPS[i - 1], b = DROPS[i], m = (a + b) / 2, w = (b - a) / 2, y = 400;
    const swag = (dy, q = 0) => `M${a} ${y} H${b} C${b - q} ${y + dy * 0.62} ${m + w * 0.5} ${y + dy} ${m} ${y + dy} C${m - w * 0.5} ${y + dy} ${a + q} ${y + dy * 0.62} ${a} ${y}Z`;
    solid(c, swag(54), ['#FFE9E6', '#FFE3DE', '#F6C2C6'], y, y + 54, { hi: 0, lo: 0.3, w: 5, ink: rosy });
    const p = solid(c, swag(39, 4), ['#EE7F9C', '#FBA9BA', '#F285A0'], y, y + 39, { hi: 0, lo: 0.34, w: 5, ink: rosy });
    inside(c, p, () => { for (const [k, al] of [[0.36, 0.5], [0.7, 0.42]]) { P(c, `M${a + 2} ${y} C${a + w * 0.4} ${y + 40 * k} ${b - w * 0.4} ${y + 40 * k} ${b - 2} ${y}`, null, rosy(al * 0.44), 4); P(c, `M${a + 2} ${y + 4} C${a + w * 0.4} ${y + 4 + 40 * k} ${b - w * 0.4} ${y + 4 + 40 * k} ${b - 2} ${y + 4}`, null, white(al * 0.8), 2.4); } });
  }
  for (const x of DROPS.slice(1, -1)) { goldRing(c, x - 6, 404, 12, 9, 4); solid(c, `M${x - 4} 412 H${x + 4} C${x + 5} 424 ${x + 12} 432 ${x + 11} 441 C${x + 10} 452 ${x - 10} 452 ${x - 11} 441 C${x - 12} 432 ${x - 5} 424 ${x - 4} 412Z`, GOLD, 412, 450, { hi: 0.7, lo: 0.44, w: 4, ink: warm }); E(c, x - 4, 436, 2.4, 5, white(0.8), 0.2); }
}
function beam(c) {
  // ค้ำยันม้วนใต้ปลายคาน
  pair(c, () => {
    tube(c, 'M524 552 C508 488 474 450 424 443 C396 439 378 446 378 461 C378 476 401 476 401 461 C401 454 393 453 392 459', 15, IVORY); tube(c, 'M514 476 C506 456 482 450 480 464 C481 472 490 470 489 464', 7, IVORY);
  });
  // ปลายคานบานออก หัวมน
  pair(c, () => {
    const w = solid(c, 'M560 374 H486 C440 376 388 386 366 400 C352 410 356 426 378 432 C410 440 452 430 500 420 H560Z', CREAM, 374, 436, { hi: 0.7, lo: 0.4, w: 8, ink: warm });
    inside(c, w, () => { P(c, 'M572 397 H492 C444 399 394 408 366 422', null, warm(0.24), 3); P(c, 'M572 400 H492 C444 402 394 411 366 425', null, white(0.8), 2.6); P(c, 'M572 386 H488 C440 388 394 396 366 409', null, white(0.7), 5); });
  });
  // คานหน้า
  const b = solid(c, box(556, 366, 662, 42, 3), ['#FFFDF7', '#FFF3E4', '#F6E0CC'], 366, 408, { hi: 0.4, lo: 0.36, w: 5, ink: warm });
  inside(c, b, () => { c.fillStyle = '#FFFEFA'; c.fillRect(556, 366, 662, 8); c.fillStyle = warm(0.24); c.fillRect(556, 377, 662, 2); c.fillStyle = white(0.9); c.fillRect(556, 379, 662, 2.4); c.fillStyle = warm(0.2); c.fillRect(556, 396, 662, 2); c.fillStyle = white(0.85); c.fillRect(556, 398, 662, 2.4); });
  // หัวเสาสี่เหลี่ยมรับคาน
  pair(c, () => { slab(c, 484, 378, 96, 36, 4); slab(c, 474, 367, 116, 14, 5); slab(c, 490, 408, 84, 12, 4); });
  crest(c);
  // ช่อมุมคาน
  pair(c, () => {
    vine(c, 'M598 376 C602 390 604 404 604 422', 6);
    bud(c, 462, 327, 12, 'pink', -0.35);
    posy(c, [[448, 346, -146, 42, 0], [430, 362, 186, 36, 1], [440, 378, 148, 38, 0], [462, 378, 112, 36, 1], [486, 378, 80, 38, 0], [512, 372, 40, 34, 2], [500, 334, -56, 44, 0], [520, 342, -30, 40, 1], [470, 334, -106, 36, 1], [534, 360, 8, 38, 0], [530, 366, 44, 32, 2], [456, 372, 136, 30, 2]],
      [[431, 369, 18, 'peach', 0.3], [528, 355, 19, 'blush', 0.8], [478, 353, 33, 'pink', 0.4]]);
    posy(c, [[590, 352, -124, 42, 0], [612, 348, -66, 40, 1], [650, 358, -20, 44, 0], [646, 366, 14, 46, 1], [628, 380, 48, 44, 0], [592, 372, 178, 36, 1], [622, 388, 84, 34, 2]],
      [[641, 356, 16, 'blush', 0.2], [604, 369, 25, 'cream', 0.6]]);
  });
}
function crest(c) {
  const d = 'M766 392 C790 390 800 378 808 366 C818 350 836 346 850 350 C856 330 870 320 887 320 C904 320 918 330 924 350 C938 346 956 350 966 366 C974 378 984 390 1008 392Z';
  over(c, () => { c.translate(0, 5); feather(c, d, warm, 0.2, 14, 6); });
  const p = solid(c, d, ['#FFFDF7', '#FFF6EA', '#FCECDB'], 320, 392, { hi: 0.9, lo: 0.1, w: 6, ink: warm });
  inside(c, p, () => { c.save(); c.translate(CX, 404); c.scale(0.87, 0.85); c.translate(-CX, -392); P(c, d, null, G(c, 0, 330, 0, 372, warm(0.24), warm(0)), 3); c.translate(0, 2.4); P(c, d, null, G(c, 0, 330, 0, 372, white(0.9), white(0)), 2.6); c.restore(); });
  pair(c, () => { tube(c, 'M836 352 C818 356 812 372 798 386 C784 397 764 392 764 378 C765 366 782 366 782 377 C782 383 774 384 773 379', 10); });
  leaves(c, [[872, 368, 172, 38, 0], [902, 368, 8, 38, 0], [874, 372, 152, 28, 2], [900, 372, 28, 28, 2]]); rose(c, 887, 360, 22, 'pink', 0.3);
}

// ── เสาหน้า + เถากุหลาบ (ทับตัวน้อง) ───────────────────────────────
function column(c) {
  const shaft = pillar(c, 506, 440, 50, 312);
  inside(c, shaft, () => {
    for (const [x, w, a] of [[512, 3, 0.2], [521, 3.4, 0.2], [531, 3.6, 0.2], [541, 3.4, 0.24], [549, 3, 0.26]]) { c.fillStyle = warm(a); c.fillRect(x, 462, w, 276); c.fillStyle = white(0.8); c.fillRect(x + w, 462, 1.8, 276); }
    fall(c, 506, 440, 50, 46, 0.3); c.fillStyle = G(c, 0, 690, 0, 752, warm(0), warm(0.2)); c.fillRect(506, 690, 50, 62);
  });
  goldRing(c, 495, 416, 72, 17, 5); slab(c, 502, 432, 58, 15, 4); goldRing(c, 498, 445, 66, 12, 5);
  slab(c, 494, 738, 74, 13, 6); goldRing(c, 498, 749, 66, 8, 3); slab(c, 491, 755, 80, 15, 7); goldRing(c, 483, 767, 96, 25, 7);
}
function climbing(c) {
  vine(c, 'M598 424 C590 452 588 476 582 500 C576 528 562 548 538 574 C508 606 486 630 490 660 C498 690 540 690 566 722', 9);
  vine(c, 'M592 470 C604 500 600 520 590 540', 5); vine(c, 'M532 582 C542 600 546 606 546 614', 4); vine(c, 'M514 604 C500 602 492 600 486 598', 5); vine(c, 'M536 684 C528 696 524 704 520 712', 4);
  leaves(c, [[592, 440, 150, 34, 1], [594, 446, 20, 38, 0], [604, 462, -28, 40, 0], [602, 470, 40, 38, 1], [562, 462, 196, 40, 0], [560, 478, 156, 36, 1], [598, 508, 12, 44, 0], [596, 514, 56, 38, 1], [586, 502, 160, 32, 2],
    [552, 528, 206, 42, 0], [556, 550, 168, 42, 1], [592, 552, 30, 40, 0], [580, 562, 76, 42, 1], [560, 566, 116, 36, 2], [508, 566, 200, 40, 0], [502, 584, 168, 34, 1], [540, 600, 40, 30, 2],
    [494, 630, 196, 32, 1], [490, 650, 20, 36, 0], [488, 668, 138, 36, 1], [496, 676, 60, 34, 2], [556, 672, -26, 34, 0], [548, 694, 70, 40, 0], [562, 716, 26, 44, 1], [566, 722, 74, 30, 0], [528, 692, 130, 32, 1]]);
  bud(c, 516, 552, 10, 'blush', -0.3); bud(c, 486, 604, 15, 'pink', -0.9); bud(c, 548, 612, 11, 'pink', 2.5); bud(c, 502, 646, 12, 'pink', 0.1); bud(c, 520, 710, 8, 'pink', 3.5);
  for (const [x, y, r, k, a] of [[575, 401, 18, 'pink', 0.2], [602, 421, 21, 'pink', 0.9], [581, 468, 22, 'peach', 0.4], [571, 541, 26, 'pink', 0.3], [520, 578, 27, 'cream', 0.8], [482, 657, 18, 'blush', 0.1], [538, 678, 20, 'pink', 0.6]]) rose(c, x, y, r, k, a);
}
const frontArt = (c) => art(c, () => pair(c, () => { column(c); climbing(c); }));
/** เงากลางคืนของชั้นหน้า (วาดหลังม่านสีของถนน จึงต้องทาเอง) */
function frontNight(c) { still(c, 'roseF', ...FRONT_BOX, frontArt); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#2A1E66'; c.fillRect(-200, 0, 400, 420); }

// ── โคมกุหลาบ (แกว่งเบา ๆ) ─────────────────────────────────────────
let lampArt;
const LAMP = { w: 90, h: 136, s: 1.7 };
/** โคมหนึ่งดวง: 0,0 = จุดแขวน (พิกเซลของแบบ) */
function lampBody(c) {
  for (const y of [4, 14, 24]) { c.lineWidth = 3; c.strokeStyle = '#D39A40'; c.beginPath(); c.ellipse(0, y, 3.6, 6, 0, 0, TAU); c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#FFE9AE'; c.beginPath(); c.ellipse(-0.6, y - 0.6, 3.6, 6, 0, 2.6, 4.4); c.stroke(); }
  const g = c.createRadialGradient(0, 76, 2, 0, 74, 30); g.addColorStop(0, '#FFFFF4'); g.addColorStop(0.55, '#FFF0C0'); g.addColorStop(1, '#F6CE86');
  P(c, 'M-22 56 H22 C27 74 22 92 13 102 H-13 C-22 92 -27 74 -22 56Z', g); for (const x of [-11, 0, 11]) P(c, `M${x * 1.4} 56 C${x * 1.9} 74 ${x * 1.5} 92 ${x * 0.8} 102`, null, 'rgba(222,160,76,.6)', 2.6);
  goldRing(c, -17, 100, 34, 9, 4); solid(c, 'M-9 108 H9 C8 116 5 118 0 125 C-5 118 -8 116 -9 108Z', GOLD, 108, 125, { hi: 0.6, lo: 0.4, w: 3, ink: warm });
  for (const x of [-22, 22, 0]) solid(c, `M0 32 C${x - 16} 36 ${x * 1.2 - 14} 52 ${x * 1.35 - 6} 64 C${x * 1.2 + 4} 66 ${x + 12} 60 ${x + 15} 52 C${x * 0.7 + 12} 42 6 36 0 32Z`, ['#FFD0D9', '#F9A2B6', '#E97E98'], 32, 66, { hi: 0.6, lo: 0.34, w: 4, ink: rosy });
  goldRing(c, -9, 28, 18, 8, 4);
}
function lanterns(c, t) {
  if (!lampArt) { lampArt = document.createElement('canvas'); lampArt.width = LAMP.w * LAMP.s; lampArt.height = LAMP.h * LAMP.s; const g = lampArt.getContext('2d'); g.scale(LAMP.s, LAMP.s); g.translate(LAMP.w / 2, 4); lampBody(g); }
  for (const d of [-1, 1]) { c.save(); c.translate(d * ROSE.lamp[0], BASE + (444 - OY) * K); c.rotate(Math.sin(t * 0.03 + d) * 0.05); c.scale(K, K); c.drawImage(lampArt, -LAMP.w / 2, -4, LAMP.w, LAMP.h); c.restore(); }
}

// ── กลีบปลิว ประกาย (สด) ─────────────────────────────────────────────
/** กลีบกุหลาบปลิวลงช้า ๆ · front = กลีบที่อยู่หน้าน้อง */
function petals(c, t, front) {
  for (let i = front ? 0 : 1; i < 10; i += 2) {
    const life = 520 + (i % 4) * 70, u = ((t + i * 173) % life) / life, n = Math.floor((t + i * 173) / life), x0 = (((n * 157 + i * 211) % 100) / 100 - 0.5) * 620, y0 = 128 + ((n * 71 + i * 37) % 60), floor = front ? FRONT - 4 : ROSE_Y - 2;
    const y = y0 + (floor - y0) * Math.min(1, u * 1.16), rest = u > 0.862, a = Math.min(1, u * 9) * (u > 0.93 ? (1 - u) / 0.07 : 1), w = rest ? 0.862 : u;
    c.globalAlpha = a; petalAt(c, x0 + 26 * Math.sin(w * 15 + i) + 46 * w, y, 3.6, rest ? 0.2 * i : Math.sin(w * 20 + i) * 0.9, i % 3 === 0, rest ? 0.5 : 0.62 + 0.3 * Math.abs(Math.sin(w * 13 + i)));
  }
  c.globalAlpha = 1;
}
const SPARKS = [[-118, 128, 0], [-52, 86, 2.1], [96, 104, 4], [148, 150, 1.2], [0, 22, 3.1], [44, 96, 5.2]];
function sparkle(c, t) {
  for (const [x, y, p] of SPARKS) {
    const a = Math.max(0, Math.sin(t * 0.028 + p)) ** 6; if (a < 0.03) continue;
    c.save(); c.translate(x, y); c.scale(6.4 * (0.6 + 0.4 * a), 6.4 * (0.6 + 0.4 * a)); c.globalAlpha = a * 0.95; P(c, 'M0 -1 C.08 -.2 .2 -.08 1 0 C.2 .08 .08 .2 0 1 C-.08 .2 -.2 .08 -1 0 C-.2 -.08 -.08 -.2 0 -1Z', '#FFFFFA'); c.restore();
  }
}

// ── ส่งเข้าเมือง ───────────────────────────────────────────────────
const PIECES = [
  ['roseP', -HALF - 6, ROSE_Y - 16, HALF * 2 + 12, 58, platform],
  ['roseL', -HALF - 14, 176, 232, 152, (c) => wingArt(c, -1)], ['roseR', HALF - 218, 176, 232, 152, (c) => wingArt(c, 1)],
  ['roseIn', -146, 164, 292, 176, (c) => art(c, inner)],
  ['roseTop', -230, 0, 460, 226, (c) => art(c, () => { valance(c); dome(c); crown(c); beam(c); })],
];
const FRONT_BOX = [-184, 156, 368, 188];
const still = (c, key, x, y, w, h, draw) => cached(c, key, x, y, w, h, (cc) => { cc.lineJoin = cc.lineCap = 'round'; draw(cc); });
const gapTo = (camX, vw) => Math.max(ROSE.x - HALF - 20 - camX - vw, camX - ROSE.x - HALF - 20);

const JOBS = [...PIECES, ['roseF', ...FRONT_BOX, frontArt], ['roseFn', ...FRONT_BOX, frontNight]];
let jobK = 0, jobN = 0, jobT = 0;
/** ทั้งหลังที่อยู่หลังตัวน้อง · ยังไม่เข้าจอแต่ใกล้แล้ว = ทยอยอบภาพทีละชิ้น เว้นช่วง ไม่ให้สะดุดตอนเดินมาถึง */
export function drawRosePavilion(c, camX, vw, t) {
  const gap = gapTo(camX, vw); if (gap > 900) return;
  c.save(); c.translate(ROSE.x, 0);
  if (gap > 0) {
    const k = c.getTransform().a; if (jobK !== k) { jobK = k; jobN = 0; }
    if (jobN < JOBS.length && Math.abs(t - jobT) > 14) { jobT = t; still(c, ...JOBS[jobN++]); }
    c.restore(); return;
  }
  for (const q of PIECES) still(c, ...q);
  sparkle(c, t); lanterns(c, t); petals(c, t, false);
  c.restore();
}
/** เสาหน้ากับเถากุหลาบ (ทับตัวน้อง) + กลีบปลิวหน้าสุด */
export function drawRoseFront(c, camX, vw, t, S) {
  if (gapTo(camX, vw) > 0) return;
  c.save(); c.translate(ROSE.x, 0);
  still(c, 'roseF', ...FRONT_BOX, frontArt);
  if (S.night + S.dusk > 0) { c.save(); c.globalAlpha = 0.4 * S.night + 0.12 * S.dusk; still(c, 'roseFn', ...FRONT_BOX, frontNight); c.restore(); }
  petals(c, t, true);
  c.restore();
}
/** ไฟกลางคืน (c อยู่ที่กลางศาลา ระดับถนน GY) — โคมสองดวง + โดมแก้วเรืองจากข้างใน */
export function drawRoseLights(c, t, a, level, glow) {
  const pearl = '255,245,196', amber = '255,184,104', pink = '255,160,200', mint = '176,255,232';
  glow(c, 0, -196, 168, 92, amber, 0.3 * a); glow(c, -78, -186, 84, 66, pink, 0.3 * a); glow(c, 84, -190, 84, 66, mint, 0.26 * a);
  glow(c, 0, -92, 150, 86, amber, 0.34 * a);
  for (const x of DROPS.slice(1, -1)) { const dx = (x - CX) * K, b = 0.8 + 0.2 * Math.sin(t * 0.04 + x); glow(c, dx, BASE + (441 - OY) * K - GY, 11, 12, amber, 0.62 * a * b); glow(c, dx, BASE + (438 - OY) * K - GY, 3.4, 4.4, pearl, 0.9 * a * b); }
  for (const d of [-1, 1]) { const x = d * ROSE.lamp[0], y = ROSE.lamp[1] - GY; glow(c, x, y, 58, 62, amber, 0.56 * a); glow(c, x, y, 17, 20, pearl, a); if (level) glow(c, x, 4, 66, 17, amber, 0.5 * a * (0.32 + 0.22 * level)); }
  if (level) glow(c, 0, 2, 176, 20, amber, 0.72 * a * (0.32 + 0.22 * level));
}
/** ดวงไฟไว้ทาแสงขอบตัวน้อง (town-daylight.js) */
export const ROSE_LIGHTS = [...[-1, 1].map((d) => ({ x: ROSE.x + d * ROSE.lamp[0], y: ROSE.lamp[1], r: 74, w: 0.85 })), { x: ROSE.x, y: GY - 122, r: 130, w: 0.6 }];
/** ภาพย่อ (แผนที่เรือ): ศาลาแก้วไม่มีปีกข้าง — ฐานกลางที่ 0,0 หน่วยเมือง */
export function drawRoseMini(c) {
  c.save(); c.translate(0, -BASE); c.lineJoin = c.lineCap = 'round';
  art(c, () => { slab(c, 440, 772, 894, 34, 8, ['#FFEDE6', '#F6C4C6', '#E39DA9']); inner(c); valance(c); dome(c); crown(c); beam(c); pair(c, () => { column(c); climbing(c); }); });
  c.save(); c.translate(0, 0); lanterns(c, 0); c.restore(); c.restore();
}
