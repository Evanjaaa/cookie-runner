// src/town/town-windmill.js
// ─────────────────────────────────────────────────────────────
// กังหันลมหลังใหญ่ในทุ่งกังหัน (ผู้ใช้ 24 ธ.ค. 2026 ตามแบบ "กังหันลมกับระเบียงไม้สีมิ้นต์")
//   หอปูนครีม หลังคาโดมชมพูเกล็ดซ้อน ใบพัดหมุนช้า ๆ ประตูมิ้นต์เปิดได้ · ชั้น 2 = ระเบียงไม้เดินเล่นได้
//   กดเปิดประตู → ออร่าพาขึ้นระเบียง / ลงมา (mill-lift.js)
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// พิกัดในไฟล์ = หน่วยวาด (ย่อด้วย MILL.k) · 0,0 = กลางฐานที่ระดับถนน · ขึ้นบน = ค่าลบ
//   สัดส่วนต่างจากแบบเล็กน้อย: ระเบียงกว้างขึ้นให้เดินได้ ประตูสูงพอดีตัวน้อง
// ลำดับชั้น: ตัวหอ → ประตูชั้นบน → เงาใบพัด → ใบพัด → ดุม → พื้นระเบียง → ประตูล่าง → ราวหน้า (วาดทับน้องที่ยืนบนระเบียง)
// ผิวที่ยืนได้อยู่ใน layout.js (ใช้ MILL ชุดเดียวกัน)
// ─────────────────────────────────────────────────────────────
import { GY, MILL } from './layout.js';
import { cached, cachedImage } from './world.js';
import { litImage } from './lit-hook.js';
import { TAU, G, P, E, R, inside, paw } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';

const { k: K, x: MX, half: HALF, deck: DECK, hub: HUB, sail: SAIL } = MILL;
// ชิ้นชั้นบนวาดด้วยพิกัดเดิมของแบบ แล้วยกทั้งชิ้น: UP = ระเบียง ราว ประตูบน (แบบ = พื้นระเบียงที่ 352) · TOP = หลังคา (แบบ = ดุมที่ −722)
const UP = DECK - 352, TOP = -722 - HUB;
const lifted = (c, fn, up = UP) => { c.save(); c.translate(0, -up); fn(c); c.restore(); };
const SH = (a) => `rgba(112,60,34,${a})`, SP = (a) => `rgba(150,44,78,${a})`, SM = (a) => `rgba(18,72,62,${a})`, SG = (a) => `rgba(140,82,20,${a})`;   // เงาปูน/ไม้ · ชมพู · มิ้นต์ · ทอง
const WALL = ['#EFCBA0', [0.14, '#FFE9C9'], [0.42, '#FFF8E9'], [0.8, '#FFF0D8'], '#F2D2A8'];
const STONE = ['#FFF3DA', '#FCDDAE', '#EBBB82'], CREAM = ['#FFFDF5', '#FFF3DF', '#F0D6B2'], WOOD = ['#F7C98A', '#E2A25A', '#BF7C3C'], GOLD = ['#FFF0AE', '#FBCD5C', '#DC9A32'];
const MINT = ['#B5E0CD', '#8CC5AF', '#68A28E'], PINK = ['#FFD0D8', '#FFB6C3', '#F69CAE', '#EA8399'];
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const fall = (c, x, y, w, h, a, ink = SH) => { c.fillStyle = G(c, 0, y, 0, y + h, ink(a), ink(0)); c.fillRect(x, y, w, h); };
const pair = (c, fn) => { fn(c, -1); c.save(); c.scale(-1, 1); fn(c, 1); c.restore(); };   // วาดข้างซ้าย แล้วกลับด้านเป็นข้างขวา

// ── ต้นไม้ดอกไม้ข้างฐาน ─────────────────────────────────────────
function leaf(c, x, y, x1, y1, w, q) {
  const L = Math.hypot(x1 - x, y1 - y);
  c.save(); c.translate(x, y); c.rotate(Math.atan2(y1 - y, x1 - x));
  const d = P(c, `M0 0 C${L * 0.16} ${-w} ${L * 0.62} ${-w} ${L} 0 C${L * 0.62} ${w} ${L * 0.16} ${w} 0 0Z`, G(c, 0, 0, L, 0, q[1], q[0]));
  inside(c, d, () => { c.globalAlpha = 0.5; c.fillStyle = q[1]; c.fillRect(0, 0, L, w); });
  c.lineCap = 'round'; P(c, `M${L * 0.1} 0 H${L * 0.84}`, null, 'rgba(246,255,214,.6)', Math.max(1.4, w * 0.12)); c.restore();
}
const LEAF = [['#C6E47E', '#8DBE4B'], ['#A9D266', '#6FA83E'], ['#8EC35C', '#5A9440']];
function bloom(c, x, y, r, q, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); E(c, 1, 4, r * 1.02, r * 0.98, SH(0.16));
  for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * TAU) / 5); E(c, 0, -r * 0.6, r * 0.46, r * 0.5, G(c, 0, -r * 1.1, 0, 0, q[0], q[1])); c.restore(); }
  for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * TAU) / 5); P(c, `M0 ${-r * 0.24} V${-r * 0.62}`, null, q[2], r * 0.07); E(c, -r * 0.12, -r * 0.82, r * 0.13, r * 0.09, 'rgba(255,255,255,.65)', -0.5); c.restore(); }
  E(c, 0, 0, r * 0.3, r * 0.3, rg(c, -r * 0.08, -r * 0.1, r * 0.34, [0, '#FFF0A0'], [1, '#F2B43C'])); c.restore();
}
const ROSE = ['#FFC4D2', '#F490AC', 'rgba(206,72,112,.5)'], DAISY = ['#FFFFFF', '#FBE9DC', 'rgba(214,176,150,.6)'];
function bed(c) {   // แปลงข้างซ้าย
  for (const [a, b, d, e, w, q] of [[-262, -34, -316, -84, 15, 1], [-262, -34, -300, -104, 14, 0], [-236, -34, -240, -108, 13, 2], [-176, -34, -134, -78, 14, 1], [-186, -34, -156, -92, 13, 0], [-206, -34, -196, -72, 12, 2]]) leaf(c, a, b, d, e, w, LEAF[q]);
  P(c, 'M-226 -30 Q-230 -50 -232 -70', null, '#6FA83E', 5); bloom(c, -232, -76, 29, ROSE, 0.1); bloom(c, -275, -54, 25, DAISY, 0.3); bloom(c, -184, -48, 20, DAISY, -0.2);
}

// ── ชิ้นปูน ─────────────────────────────────────────────────────
/** กรอบซุ้มโค้ง: ครึ่งช่อง ri · หนา t · แนวเริ่มโค้ง ys · โคน yb */
function arch(c, ri, t, ys, yb, cap = 1) {
  const ro = ri + t;
  const d = new Path2D(`M${-ro} ${yb} V${ys} A${ro} ${ro} 0 0 1 ${ro} ${ys} V${yb} H${ri} V${ys} A${ri} ${ri} 0 0 0 ${-ri} ${ys} V${yb}Z`);
  solid(c, d, STONE, ys - ro, yb, { w: 9, hi: 0.75, lo: 0.24, sh: 5, ink: SH });
  if (!cap) return;
  for (const s of [-1, 1]) solid(c, box(s * (ri + t / 2) - t / 2 - 9, ys - 13, t + 18, 26, 9), STONE, ys - 13, ys + 13, { w: 6, hi: 0.8, lo: 0.3, sh: 4 });
}
const hole = (ri, ys, yb) => new Path2D(`M${-ri} ${yb} V${ys} A${ri} ${ri} 0 0 1 ${ri} ${ys} V${yb}Z`);
/** กระจกมิ้นต์ไล่เงา + ประกายเฉียง */
function glass(c, p, x, y, w, h) {
  c.fillStyle = G(c, 0, y, 0, y + h, '#7FB9AC', [0.5, '#97CDBE'], '#B9E3D3'); c.fill(p);
  inside(c, p, () => { fall(c, x, y, w, h * 0.34, 0.3, SM); c.fillStyle = 'rgba(255,255,255,.26)'; for (const [a, b] of [[0.1, 0.24], [0.42, 0.1]]) { c.beginPath(); c.moveTo(x + w * a, y + h * 0.72); c.lineTo(x + w * (a + 0.5), y + h * 0.1); c.lineTo(x + w * (a + 0.5 + b), y + h * 0.1); c.lineTo(x + w * (a + b), y + h * 0.72); c.fill(); } });
}
const WINS = [{ x: -192, ri: 36, ys: -204, yb: -98, sill: 60 }, { x: -170, ri: 31, ys: -440, yb: -352, sill: 52 }];   // หน้าต่างซ้าย ชั้นล่าง / ชั้นลอยใต้ระเบียง (ขวา = กลับด้าน)
const winHole = (w) => hole(w.ri, w.ys, w.yb);
const bars = (c, w, a = 1) => { c.globalAlpha *= a; R(c, -3.5, w.ys - w.ri, 7, w.yb - w.ys + w.ri + 8, 3, CREAM[0]); R(c, -w.ri, w.ys + w.ri - 2, w.ri * 2, 7, 3, CREAM[0]); };
function windowBox(c, w) {
  c.save(); c.translate(w.x, 0);
  const p = winHole(w); glass(c, p, -w.ri, w.ys - w.ri, w.ri * 2, w.yb - w.ys + w.ri);
  inside(c, p, () => { c.save(); c.translate(2, 4); c.globalAlpha = 0.25; R(c, -3.5, w.ys - 56, 7, 180, 3, SM(1)); R(c, -40, w.ys + w.ri - 2, 80, 7, 3, SM(1)); c.restore(); c.save(); bars(c, w); c.restore(); });
  arch(c, w.ri, 14, w.ys, w.yb, 0);
  solid(c, box(-w.sill, w.yb - 8, w.sill * 2, 27, 10), STONE, w.yb - 8, w.yb + 19, { w: 7, hi: 0.8, lo: 0.3, sh: 6 });
  c.restore();
}
const EYE = { y: -420, r: 43 };   // หน้าต่างกลมกลางชั้นลอย
const eyeHole = () => { const p = new Path2D(); p.arc(0, EYE.y, EYE.r, 0, TAU); return p; };
const eyeBars = (c, a = 1) => { c.globalAlpha *= a; R(c, -3.5, EYE.y - EYE.r, 7, EYE.r * 2, 3, CREAM[0]); R(c, -EYE.r, EYE.y - 3.5, EYE.r * 2, 7, 3, CREAM[0]); };
function eyeWindow(c) {
  const p = eyeHole(), r = EYE.r, ring = new Path2D(); ring.arc(0, EYE.y, r + 16, 0, TAU); ring.moveTo(r, EYE.y); ring.arc(0, EYE.y, r, 0, TAU, true);
  glass(c, p, -r, EYE.y - r, r * 2, r * 2);
  inside(c, p, () => { c.save(); c.translate(2, 4); c.globalAlpha = 0.25; R(c, -3.5, EYE.y - r, 7, r * 2, 3, SM(1)); R(c, -r, EYE.y - 3.5, r * 2, 7, 3, SM(1)); c.restore(); c.save(); eyeBars(c); c.restore(); });
  solid(c, ring, STONE, EYE.y - r - 16, EYE.y + r + 16, { w: 8, hi: 0.75, lo: 0.24, sh: 5, ink: SH });
}
/** ดอกไม้บนขอบหน้าต่างชั้นลอย (ซ้าย) */
function sillFlowers(c) {
  const w = WINS[1], y = w.yb - 6;
  c.save(); c.translate(w.x, 0);
  for (const [a, d, e, q] of [[-26, -50, -26, 1], [-22, -36, -36, 0], [24, 48, -28, 2], [20, 32, -38, 1], [0, -8, -34, 2]]) leaf(c, a, y + 4, d, y + e, 9, LEAF[q]);
  bloom(c, -28, y - 11, 14, DAISY, 0.2); bloom(c, 29, y - 10, 14, DAISY, -0.3); bloom(c, 0, y - 13, 17, ROSE, 0.1);
  c.restore();
}
const WALL_TOP = -720 - TOP;
const WALL_D = `M-287 -16 C-276 -150 -264 -330 -255 -470 C-246 -620 -226 -800 -212 ${WALL_TOP} H212 C226 -800 246 -620 255 -470 C264 -330 276 -150 287 -16Z`;
const BRICKS = [[-196, -806, 46], [-176, -778, 34], [-206, -700, 36], [150, -806, 46], [138, -778, 36], [168, -704, 38], [-150, -884, 34], [120, -882, 34], [-262, -140, 28], [234, -140, 28], [-142, -276, 30], [116, -274, 30], [-176, -294, 34], [-98, -514, 36], [62, -518, 34], [-244, -300, 28], [212, -306, 30], [-84, -334, 28], [60, -330, 28]];

function tower(c) {
  E(c, 0, 4, 330, 20, 'rgba(84,44,96,.22)');
  // ฐานหินสีน้ำผึ้ง → ผนังครีมสอบขึ้น
  solid(c, box(-314, -38, 628, 40, [17, 17, 12, 12]), ['#F9D49B', '#EEB973', '#D4944E'], -38, 2, { w: 8, hi: 0.6, lo: 0.3 });
  const w = solid(c, WALL_D, WALL, WALL_TOP, -16, { across: [-287, 287], w: 9, hi: 0, lo: 0.12 });
  inside(c, w, () => {
    c.fillStyle = rg(c, 50, -520 - UP, 260, [0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-300, WALL_TOP, 600, 440);
    c.fillStyle = rg(c, 46, -410, 230, [0, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-300, -600, 600, 420);
    c.fillStyle = rg(c, 40, -170, 250, [0, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-300, -310, 600, 300);
    for (const [x, y, bw] of BRICKS) { R(c, x, y, bw, 19, 5, 'rgba(232,186,136,.62)'); R(c, x + 3, y + 15, bw - 6, 3, 1.5, SH(0.14)); R(c, x + 4, y + 2, bw - 8, 3, 1.5, 'rgba(255,248,226,.55)'); }
    fall(c, -300, -706 - TOP, 600, 96, 0.34); fall(c, -300, -304 - UP, 600, 74, 0.34);
    c.fillStyle = G(c, 0, -110, 0, -30, SH(0), SH(0.16)); c.fillRect(-300, -110, 600, 90);
  });
  // ช่องประตูระเบียง (ข้างในอุ่นมืด) + กรอบ
  lifted(c, () => {
    const up = upHole(); c.fillStyle = G(c, 0, UP_YS - 74, 0, DECK_BACK, '#5E4038', '#8A6250'); c.fill(up); inside(c, up, () => { c.fillStyle = rg(c, 0, -430, 110, [0, 'rgba(255,208,140,.75)'], [1, 'rgba(255,190,120,0)']); c.fillRect(-80, -630, 160, 260); fall(c, -80, UP_YS - 76, 160, 60, 0.4); });
    arch(c, 74, 20, UP_YS, DECK_BACK);
  });
  eyeWindow(c);
  pair(c, () => { for (const w of WINS) windowBox(c, w); sillFlowers(c); });
  // ประตูล่าง: ช่อง + กรอบ + บันไดหินสองขั้น
  const lo = hole(88, -170, -30); c.fillStyle = G(c, 0, -258, 0, -30, '#54382F', '#7A5344'); c.fill(lo);
  arch(c, 88, 27, -170, -30);
  solid(c, box(-140, -34, 280, 24, 8), STONE, -34, -10, { w: 7, hi: 0.85, lo: 0.26, sh: 3 });
  solid(c, box(-162, -17, 324, 21, 8), CREAM, -17, 4, { w: 7, hi: 0.9, lo: 0.34 });
  pair(c, bed);
}
const DECK_BACK = -392;   // ขอบหลังพื้นระเบียง (ชิดผนัง)
const UP_YS = -516, upHole = () => hole(74, UP_YS, DECK_BACK);   // ช่องประตูระเบียง (พิกัดแบบ ก่อนยก)

// ── หลังคาโดม + ยอดอุ้งเท้าทอง ─────────────────────────────────
const DOME = 'M-262 -742 C-262 -888 -150 -990 0 -990 C150 -990 262 -888 262 -742Z';
/** แถวเกล็ด: ทุกอย่างเหนือเส้นหยัก y (n หยัก ลึก d) */
function scales(c, y, n, d, shift, col) {
  const w = 560 / n, x0 = -280 - shift * w; let s = `M${x0} -1010 V${y}`;
  for (let i = 0; i < n + 1; i++) s += ` a${w / 2} ${d} 0 0 0 ${w} 0`;
  const p = new Path2D(s + ' V-1010Z');
  c.save(); c.translate(0, 7); c.fillStyle = SP(0.3); c.fill(p); c.restore();
  c.save(); c.translate(0, 3); c.fillStyle = SP(0.24); c.fill(p); c.restore();
  c.fillStyle = G(c, 0, y - 74, 0, y + d, col[0], col[1]); c.fill(p);
  inside(c, p, () => { c.save(); c.translate(0, -3.5); c.lineWidth = 5; c.strokeStyle = 'rgba(255,240,244,.5)'; c.stroke(p); c.restore(); });
}
function dome(c) { lifted(c, domeArt, TOP); }
function domeArt(c) {
  const p = new Path2D(DOME);
  c.fillStyle = PINK[3]; c.fill(p);
  inside(c, p, () => {
    c.fillStyle = G(c, 0, -830, 0, -742, '#F08FA3', '#E27990'); c.fillRect(-270, -840, 540, 100);
    scales(c, -794, 7, 26, 0.5, ['#F8A3B4', '#F294A7']); scales(c, -862, 6, 27, 0, ['#FFB5C2', '#F9A4B5']); scales(c, -930, 5, 25, 0.5, ['#FFCAD3', '#FFB7C4']);
    c.fillStyle = rg(c, 70, -930, 220, [0, 'rgba(255,255,255,.42)'], [0.5, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']); c.fillRect(-270, -1000, 540, 260);
    c.fillStyle = G(c, -262, 0, 262, 0, SP(0.34), [0.24, SP(0)], [0.8, SP(0)], SP(0.2)); c.fillRect(-270, -1000, 540, 260);
    c.fillStyle = G(c, 0, -772, 0, -742, SP(0), SP(0.26)); c.fillRect(-270, -772, 540, 30);
  });
  solid(c, box(-272, -754, 544, 46, 20), CREAM, -754, -708, { w: 10, hi: 0.95, lo: 0.36, sh: 7 });
  // ยอด: แป้นทองสองชั้น + แผ่นอุ้งเท้า
  solid(c, 'M-46 -982 Q-46 -1002 -30 -1002 H30 Q46 -1002 46 -982 Q46 -976 40 -976 H-40 Q-46 -976 -46 -982Z', GOLD, -1002, -976, { w: 6, hi: 0.8, lo: 0.3, ink: SG });
  solid(c, box(-25, -1022, 50, 23, 10), GOLD, -1022, -999, { w: 6, hi: 0.8, lo: 0.3, ink: SG });
  const plate = (g, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of [[0, -1048, 27], [-27, -1057, 14], [-12, -1076, 14], [12, -1076, 14], [27, -1057, 14], [0, -1034, 20]]) { c.moveTo(x + r + g, y); c.arc(x, y, r + g, 0, TAU); } c.fill(); };
  plate(0, '#D38F2C'); c.save(); c.translate(0, -2); plate(-3, G(c, 0, -1090, 0, -1016, GOLD[0], GOLD[1])); c.restore();
  paw(c, 0, -1052, 2.35, '#E77A96'); paw(c, 0, -1053.5, 2.25, '#FF9CB2');
}
function hub(c) {
  E(c, 0, HUB + 7, 76, 76, SH(0.26));
  E(c, 0, HUB, 74, 74, G(c, 0, HUB - 74, 0, HUB + 74, '#FFF0AE', [0.5, '#F6C250'], '#C98527'));
  E(c, 0, HUB, 66, 66, G(c, 0, HUB - 66, 0, HUB + 66, '#EFB644', '#FFDC7E')); E(c, 0, HUB + 1.5, 57, 57, '#D9982F');
  E(c, 0, HUB, 56, 56, G(c, 0, HUB - 56, 0, HUB + 56, '#FFE9A0', '#F8C95A'));
  c.lineCap = 'round'; P(c, `M-44 ${HUB - 50} A66 66 0 0 1 8 ${HUB - 68}`, null, 'rgba(255,255,255,.8)', 6);
  paw(c, 0, HUB + 5, 4.15, '#DB6E8C'); paw(c, 0, HUB + 2, 4, G(c, 0, -10, 0, 9, '#FFADC0', '#F78BA5'));
}

// ── ใบพัด (ทั้งสี่ใบเป็นภาพเดียว หมุนทั้งแผ่น) ───────────────────
const BLADE = `M-25 -40 L-60 ${-SAIL + 46} C-63 ${-SAIL + 14} -50 ${-SAIL} -28 ${-SAIL} H28 C50 ${-SAIL} 63 ${-SAIL + 14} 60 ${-SAIL + 46} L25 -40Z`;
const CLOTH = `M-13 -50 L-46 ${-SAIL + 47} C-48 ${-SAIL + 24} -40 ${-SAIL + 14} -23 ${-SAIL + 14} H23 C40 ${-SAIL + 14} 48 ${-SAIL + 24} 46 ${-SAIL + 47} L13 -50Z`;
const four = (c, fn) => { for (let i = 0; i < 4; i++) { c.save(); c.rotate(Math.PI / 4 + (i * Math.PI) / 2); fn(c); c.restore(); } };
function blade(c) {
  solid(c, BLADE, ['#F3C083', '#DE9E57', '#C5803F'], -SAIL, -40, { w: 8, hi: 0.5, lo: 0.36 });
  const p = P(c, CLOTH, G(c, -46, 0, 46, 0, '#FBE6C0', [0.3, '#FFFBEE'], [0.7, '#FFF5DE'], '#F8E0B8'));
  inside(c, p, () => {
    c.lineWidth = 9; c.strokeStyle = SH(0.2); c.stroke(p);
    c.lineCap = 'round'; P(c, `M-50 ${-SAIL + 46} Q0 ${-SAIL + 26} 50 ${-SAIL + 46}`, null, '#F98FA6', 13); P(c, `M-50 ${-SAIL + 43} Q0 ${-SAIL + 23} 50 ${-SAIL + 43}`, null, '#FFB3C1', 6);
    for (const y of [-98, -145, -193, -242, -292]) { R(c, -56, y + 5, 112, 5, 2, SH(0.18)); R(c, -56, y - 3, 112, 8.5, 3, G(c, 0, y - 3, 0, y + 6, '#EDB673', '#CE8D4A')); }
  });
}
const sailArt = (c) => four(c, blade);
const sailShade = (c) => { c.fillStyle = '#6E3A2A'; four(c, (g) => g.fill(new Path2D(BLADE))); };

// ── ระเบียง ────────────────────────────────────────────────────
function corbel(c) {   // ค้ำยันโค้งใต้ระเบียงซ้าย: ปลายบนฝังในขอบไม้ ปลายล่างฝังในผนัง
  solid(c, 'M-324 -318 H-234 V-240 Q-234 -231 -243 -232 Q-252 -234 -256 -244 C-264 -266 -288 -278 -316 -283 Q-327 -286 -327 -298Z', WOOD, -318, -231, { w: 8, hi: 0.4, lo: 0.3, sh: 5 });
  P(c, 'M-304 -297 C-280 -292 -256 -276 -248 -252', null, SH(0.2), 4.5);
}
function deck(c) {
  pair(c, corbel);
  // ซี่ราวข้าง: โคนซ่อนหลังขอบพื้นไม้ (วาดก่อนพื้น)
  pair(c, () => { for (const x of [-284, -250]) { const y = -430 - (x + 330) * 0.24; solid(c, box(x - 6, y, 12, DECK_BACK + 8 - y, 3), BAR, y, DECK_BACK + 8, { across: [x - 6, x + 6], w: 3, hi: 0, lo: 0 }); } });
  // พื้นไม้มองจากข้างบนเฉียง ๆ: หลังแคบ หน้ากว้าง
  const f = P(c, `M-296 ${DECK_BACK} H296 C320 ${DECK_BACK + 3} 336 -374 ${HALF + 4} -334 H${-HALF - 4} C-336 -374 -320 ${DECK_BACK + 3} -296 ${DECK_BACK}Z`, G(c, 0, DECK_BACK, 0, -334, '#C88547', [0.5, '#E3A560'], '#F2BF7E'));
  inside(c, f, () => { for (const y of [-384, -369, -353]) { R(c, -350, y, 700, 2.6, 1, SH(0.26)); R(c, -350, y + 2.8, 700, 2, 1, 'rgba(255,232,190,.45)'); } fall(c, -350, DECK_BACK, 700, 26, 0.34); for (const [x, y] of [[-210, -376], [-90, -361], [60, -376], [190, -361], [-250, -345], [120, -345]]) R(c, x, y, 2.6, 13, 1, SH(0.26)); });
  // ราวข้าง: จากเสามุมหน้า (ใน rail) ลาดขึ้นไปจบในแป้นกลมบนผนัง
  pair(c, () => {
    E(c, -222, -452, 16, 19, SH(0.22)); E(c, -223, -455, 15, 18, rg(c, -228, -462, 28, [0, '#FFFFFF'], [0.5, '#FFF3DE'], [1, '#E4C296']));
    solid(c, 'M-334 -440 L-226 -466 Q-216 -466 -216 -456 Q-216 -448 -224 -446 L-334 -420Z', CREAM, -466, -420, { w: 6, hi: 0.8, lo: 0.3 });
  });
  // ขอบไม้หน้า
  R(c, -324, -312, 648, 20, 8, G(c, 0, -312, 0, -292, '#8E5528', '#A9682F'));
  const b = solid(c, box(-HALF - 10, -340, (HALF + 10) * 2, 42, 19), WOOD, -340, -298, { w: 10, hi: 0.6, lo: 0.4 });
  inside(c, b, () => { for (const [x, y, w] of [[-300, -322, 120], [-120, -316, 160], [90, -324, 130], [230, -314, 90]]) P(c, `M${x} ${y} Q${x + w * 0.5} ${y - 5} ${x + w} ${y}`, null, SH(0.16), 3); });
}
const BAR = ['#EFD4AE', [0.35, '#FFFDF5'], '#F0D8B4'];
function rail(c) {   // ราวหน้า — วาดทับน้องที่อยู่บนระเบียง
  for (let i = 1; i < 12; i++) { const x = -318 + i * 53; solid(c, box(x - 8, -416, 16, 78, 5), BAR, -416, -338, { across: [x - 8, x + 8], w: 4, hi: 0, lo: 0 }); R(c, x - 8, -404, 16, 10, 2, G(c, 0, -404, 0, -394, SH(0.24), SH(0))); }
  solid(c, box(-HALF - 2, -352, (HALF + 2) * 2, 15, 7), CREAM, -352, -337, { w: 5, hi: 0.8, lo: 0.3 });
  solid(c, box(-HALF + 6, -426, (HALF - 6) * 2, 24, 8), CREAM, -426, -402, { w: 7, hi: 0.95, lo: 0.34 });
  pair(c, () => {   // เสามุมหัวกลม: โคนฝังในขอบไม้หน้า ราวหน้ากับราวข้างจบในเสาต้นนี้
    R(c, -311, -402, 7, 50, 2, SH(0.1));
    solid(c, box(-341, -450, 28, 116, 6), BAR, -450, -334, { across: [-341, -313], w: 5, hi: 0, lo: 0 });
    solid(c, box(-346, -354, 38, 21, 7), CREAM, -354, -333, { w: 6, hi: 0.8, lo: 0.34 });
    E(c, -327, -472, 20, 20, rg(c, -334, -481, 32, [0, '#FFFFFF'], [0.5, '#FFF3DE'], [1, '#E4C296']));
    solid(c, box(-345, -456, 36, 13, 6), CREAM, -456, -443, { w: 5, hi: 0.9, lo: 0.34 });
  });
}

// ── บานประตู ───────────────────────────────────────────────────
const LEAF_BOX = [-88, -260, 176, 230];
function doorLeaf(c) {   // บานล่าง: ไม้มิ้นต์ห้าแผ่น แผ่นอุ้งเท้า ลูกบิดทอง
  const p = solid(c, hole(85, -170, -34), MINT, -255, -34, { w: 9, hi: 0.5, lo: 0.3, ink: SM });
  inside(c, p, () => {
    c.fillStyle = G(c, -85, 0, 85, 0, 'rgba(255,255,255,.18)', [0.4, 'rgba(255,255,255,0)'], SM(0.16)); c.fillRect(-88, -260, 176, 230);
    for (const x of [-51, -17, 17, 51]) { R(c, x - 1.6, -262, 3.4, 232, 1, SM(0.4)); R(c, x + 2, -262, 2.4, 232, 1, 'rgba(226,255,242,.4)'); }
    fall(c, -88, -258, 176, 50, 0.3, SM);
  });
  const plate = (g, col) => { c.fillStyle = col; c.beginPath(); for (const [x, y, r] of [[0, -166, 32], [-30, -174, 16], [-13, -196, 16], [13, -196, 16], [30, -174, 16], [0, -152, 26]]) { c.moveTo(x + r + g, y); c.arc(x, y, r + g, 0, TAU); } c.fill(); };
  c.save(); c.translate(1, 5); plate(1, SM(0.34)); c.restore(); plate(1, '#E8C294'); c.save(); c.translate(0, -2); plate(-2, G(c, 0, -212, 0, -126, '#FFFDF4', '#FFEBCF')); c.restore();
  paw(c, 0, -170, 2.9, '#EC8099'); paw(c, 0, -172, 2.8, '#FFA0B4');
  E(c, 58, -106, 17, 17, SM(0.34)); E(c, 57, -110, 16, 16, rg(c, 51, -117, 26, [0, '#FFF6C4'], [0.45, '#FAC84E'], [1, '#C98324']));
}
const upLeaf = () => new Path2D(`M-71 ${DECK_BACK} V${UP_YS} A71 71 0 0 1 -1 ${UP_YS - 71} V${DECK_BACK}Z`);
function balconyLeaf(c) {   // บานระเบียงข้างซ้าย (ครึ่งซ้ายของซุ้ม) — ข้างขวากลับด้าน
  const d = upLeaf(), pane = new Path2D(`M-60 -412 V${UP_YS} A60 60 0 0 1 -12 ${UP_YS - 58} V-412Z`);
  solid(c, d, MINT, UP_YS - 71, DECK_BACK, { w: 7, hi: 0.5, lo: 0.3, ink: SM });
  glass(c, pane, -60, UP_YS - 58, 48, 162); inside(c, pane, () => { for (const y of [-513, -463]) R(c, -64, y, 60, 6.5, 2, CREAM[0]); });
  c.save(); c.lineWidth = 3; c.strokeStyle = SM(0.3); c.stroke(pane); c.restore();
  E(c, -15, -452, 9.5, 9.5, SM(0.34)); E(c, -15.5, -455, 9, 9, rg(c, -19, -459, 15, [0, '#FFF6C4'], [0.45, '#FAC84E'], [1, '#C98324']));
}
const UP_BOX = [-73, UP_YS - 74, 73, 200];

// ── ประกอบ ─────────────────────────────────────────────────────
// ภาพของแต่ละชิ้นเก็บแยก (กรอบ = หน่วยวาด) — เตรียมไว้ทีละชิ้นก่อนเข้าจอ (warmWindmill) ไม่ให้เดินมาถึงแล้วสะดุด
const ART = {
  body: [[-346, -1096 - TOP, 692, 1126 + TOP], (c) => { tower(c); dome(c); }],
  up: [UP_BOX, balconyLeaf],
  shade: [[-SAIL - 4, -SAIL - 4, SAIL * 2 + 8, SAIL * 2 + 8], sailShade],
  sail: [[-SAIL - 4, -SAIL - 4, SAIL * 2 + 8, SAIL * 2 + 8], sailArt],
  hub: [[-80, HUB - 80, 160, 170], hub],
  deck: [[-HALF - 14, -492, (HALF + 14) * 2, 320], deck],
  leaf: [LEAF_BOX, doorLeaf],
  rail: [[-HALF - 12, -496, (HALF + 12) * 2, 168], rail],
};
const MAX = 3;
let tiny = null;
/** ภาพของชิ้น n ที่ความละเอียด s (พิกเซลต่อหน่วยเมือง) — วาดครั้งแรกครั้งเดียว */
function image(n, s) {
  const [b, fn] = ART[n], key = 'windmill:' + n, k = Math.min(MAX, s);
  let cv = cachedImage(key, k);
  if (!cv) {
    tiny ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    tiny.setTransform(k, 0, 0, k, 0, 0);
    cached(tiny, key, b[0] * K, b[1] * K, b[2] * K, b[3] * K, (c) => { c.scale(K, K); c.lineCap = c.lineJoin = 'round'; fn(c); });
    cv = cachedImage(key, k);
  }
  return cv;
}
const STILL = /body|hub|deck|rail/;   // ชิ้นที่อยู่นิ่ง = อาบแดดได้ (ใบพัดหมุน/บานประตูเปิดปิดไม่ต้อง)
const put = (c, n, s) => { const b = ART[n][0], cv = image(n, s); c.drawImage(STILL.test(n) ? litImage(c, 'windmill:' + n, ...b, cv) : cv, ...b); };
/** ชิ้นที่ยังไม่ได้วาด: วาดรอไว้เฟรมละชิ้น (เรียกตอนน้องเดินเข้ามาใกล้ แต่กังหันยังไม่เข้าจอ) */
function warm(s) { for (const n in ART) if (!cachedImage('windmill:' + n, Math.min(MAX, s))) { image(n, s); return; } }

const doors = { low: { u: 0, v: 0, until: 0 }, top: { u: 0, v: 0, until: 0 } };
/** เปิดประตู 'low' (ชั้นล่าง) / 'top' (ระเบียง) ค้างไว้อีก ms มิลลิวินาที */
export function openMillDoor(which, ms = 900) { const d = doors[which]; d.until = Math.max(d.until, performance.now() + ms); }
export const millDoor = (which) => doors[which].u;
let last = 0;
function stepDoors() {
  const now = performance.now(), dt = Math.min(50, now - last) / 16.7; last = now;
  for (const d of [doors.low, doors.top]) {
    const want = now < d.until ? 1 : 0;
    d.v += ((want - d.u) * (want ? 0.045 : 0.03) - d.v * 0.34) * dt; d.u = Math.max(0, Math.min(1.04, d.u + d.v * dt));
    if (!want && d.u < 0.003 && Math.abs(d.v) < 0.003) d.u = d.v = 0;
  }
}
/** แสงวิเศษในช่องประตูตอนเปิด */
function portal(c, p, y0, y1, u, t) {
  if (u < 0.01) return;
  const cy = (y0 + y1) / 2, h = y1 - y0;
  inside(c, p, () => {
    c.globalAlpha = Math.min(1, u * 1.5);
    c.fillStyle = rg(c, 0, cy + h * 0.1, h * 0.72, [0, '#FFFFFF'], [0.24, '#FFF4D2'], [0.52, '#FFC2DA'], [0.8, '#D3B2F8'], [1, '#A9A4F0']); c.fillRect(-100, y0 - 10, 200, h + 20);
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = t * 0.05 + (i * TAU) / 3; c.globalAlpha = 0.5 * u; c.strokeStyle = ['#FFFFFF', '#FFE9A8', '#FFD0E4'][i]; c.lineWidth = 6; c.beginPath(); for (let j = 0; j <= 16; j++) { const q = a + j * 0.2, r = 12 + j * 5; c[j ? 'lineTo' : 'moveTo'](Math.cos(q) * r, cy + h * 0.08 + Math.sin(q) * r * 1.25); } c.stroke(); }
    for (let i = 0; i < 9; i++) { const v = (t * 0.012 + i / 9) % 1, x = Math.sin(i * 2.7 + t * 0.03) * 62, r = 3.4 + (i % 3) * 1.6; c.globalAlpha = u * Math.sin(v * Math.PI); E(c, x, y1 - v * h, r, r, i % 2 ? '#FFFFFF' : '#FFF0B4'); }
  });
}
/** บานเดียวเปิดรอบบานพับซ้าย hx: หดด้านกว้าง + เอียงขอบให้เหมือนหมุนเข้าหาเรา */
function swingLeaf(c, n, s, hx, u) {
  const f = 1 - Math.min(1, u) * 0.8;
  c.save(); c.translate(hx, 0); c.transform(f, u * 0.045, 0, 1 + u * 0.012, 0, 0); c.translate(-hx, 0); put(c, n, s);
  if (u > 0.01) { const b = ART[n][0]; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.22 * u; c.clip(n === 'leaf' ? hole(85, -170, -34) : upLeaf()); c.fillStyle = SM(1); c.fillRect(b[0], b[1], b[2], b[3]); }
  c.restore();
}
let shadeClip = null;
const at = (c) => { c.save(); c.translate(MX, GY); c.scale(K, K); };
/** กังหันทั้งหลังบนถนน (ยังไม่รวมน้อง) · อยู่นอกจอแต่ใกล้แล้ว = เตรียมภาพทีละชิ้น */
export function drawWindmill(c, camX, vw, t) {
  const s = c.getTransform().a;
  if (MX + 182 < camX || MX - 182 > camX + vw) { if (MX + 1000 > camX && MX - 1000 < camX + vw) warm(s); return; }
  stepDoors(); at(c);
  put(c, 'body', s);
  const top = doors.top.u, low = doors.low.u, turn = t * 0.0042;
  lifted(c, () => { portal(c, upHole(), UP_YS - 74, DECK_BACK, top, t); swingLeaf(c, 'up', s, -72, top); c.scale(-1, 1); swingLeaf(c, 'up', s, -72, top); });
  // เงาใบพัดบนผนังกับหลังคา → ใบพัด → ดุม
  c.save(); if (!shadeClip) { shadeClip = new Path2D(WALL_D); shadeClip.addPath(new Path2D(DOME), new DOMMatrix([1, 0, 0, 1, 0, -TOP])); } c.clip(shadeClip); c.beginPath(); c.rect(-400, -1500, 800, 1500 - DECK + 40); c.clip(); c.globalAlpha = 0.17; c.translate(-9, HUB + 20); c.rotate(turn); put(c, 'shade', s); c.restore();
  c.save(); c.translate(0, HUB); c.rotate(turn); put(c, 'sail', s); c.restore();
  put(c, 'hub', s); lifted(c, () => put(c, 'deck', s));
  portal(c, hole(88, -170, -30), -258, -30, low, t); swingLeaf(c, 'leaf', s, -85, low);
  lifted(c, () => put(c, 'rail', s));
  c.restore();
}
/** ราวหน้าระเบียงอีกครั้ง ทับน้องที่ยืนอยู่บนระเบียง · veil = ม่านแสงเย็น/กลางคืน (ราวต้องมืดเท่าฉาก) */
let layer = null;
export function drawMillRail(c, veil) {
  const s = c.getTransform().a;
  if (!veil) { at(c); lifted(c, () => put(c, 'rail', s)); c.restore(); return; }
  const b = ART.rail[0], m = c.getTransform(), x0 = MX + b[0] * K, y0 = GY + (b[1] - UP) * K, W = Math.ceil(b[2] * K * m.a) + 2, H = Math.ceil(b[3] * K * m.d) + 2, px = Math.floor(x0 * m.a + m.e), py = Math.floor(y0 * m.d + m.f);
  layer ||= document.createElement('canvas'); if (layer.width < W || layer.height < H) { layer.width = W; layer.height = H; }
  const g = layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(m.a, 0, 0, m.d, m.e - px, m.f - py);
  at(g); lifted(g, () => put(g, 'rail', s)); g.restore();
  g.save(); g.globalCompositeOperation = 'source-atop'; veil(g); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0, W, H, px, py, W, H); c.restore();
}

/** แสงกลางคืน (วาดหลังม่านแสง · c อยู่ที่กลางฐานกังหัน หน่วยเมือง): หน้าต่างสว่าง ประตูระเบียงเรืองอุ่น ไฟส่องพื้นหน้าประตู */
export function drawMillLights(c, t, a, level, glow) {
  const amber = '255,178,92', pearl = '255,247,208', rose = '255,176,206', spill = a * (0.25 + 0.24 * level), low = millDoor('low'), top = millDoor('top');
  c.save(); c.scale(K, K);
  const lit = (p, y0, y1, b, ...end) => { c.globalAlpha = 0.9 * a; c.fillStyle = G(c, 0, y0, 0, y1, '#FFF3C0', ...(end.length ? end : ['#FFC777'])); c.fill(p); c.globalAlpha = 1; inside(c, p, b); };
  // ชั้นลอยมีดอกไม้บังขอบล่าง: แสงจางลงหลังยอดดอก ซี่หน้าต่างหยุดเหนือดอก
  pair(c, () => { for (const w of WINS) { c.save(); c.translate(w.x, 0); const up = w === WINS[1], fade = up ? [[0.7, '#FFD690'], [0.8, 'rgba(255,206,132,.8)'], 'rgba(255,199,119,0)'] : [];
    lit(winHole(w), w.ys - w.ri, w.yb, () => { if (up) { c.beginPath(); c.rect(-60, w.ys - 60, 120, w.yb - w.ys + 24); c.clip(); } bars(c, w, 0.82 * a); }, ...fade); c.restore(); } });
  lit(eyeHole(), EYE.y - EYE.r, EYE.y + EYE.r, () => eyeBars(c, 0.82 * a));
  c.restore();
  glow(c, 0, EYE.y * K, 30, 30, amber, 0.5 * a);
  for (const d of [-1, 1]) { glow(c, d * 68, -164, 27, 33, amber, 0.48 * a); glow(c, d * 77, -66, 34, 42, amber, 0.56 * a); if (level) glow(c, d * 77, 8, 44, 12, amber, 0.8 * spill); }
  const deckY = -DECK * K, doorY = deckY - 52;   // กลางประตูระเบียง
  glow(c, 0, doorY, 44, 50, amber, (0.5 + 0.3 * top) * a); glow(c, 0, doorY + 6, 20, 26, pearl, 0.34 * a);
  glow(c, 0, deckY - 5, 104, 22, amber, 0.44 * a);
  if (level) { glow(c, 0, 9, 96, 20, amber, 0.9 * spill); glow(c, 0, (HUB - 158) * K, 96, 62, rose, 0.32 * spill); }
  if (low > 0.02) glow(c, 0, -52, 60, 70, rose, 0.5 * low * a);
}

/** กังหันย่อบนการ์ดล่องเรือ/แผนที่ (0,0 = กลางฐาน) — ภาพนิ่ง ใบพัดกางเป็นกากบาทตามแบบ */
export function drawMillIcon(c, s = 1, turn = 0) {
  c.save(); c.scale(K * s, K * s); c.lineCap = c.lineJoin = 'round';
  tower(c); dome(c); lifted(c, () => pair(c, balconyLeaf));
  c.save(); c.translate(0, HUB); c.rotate(turn); sailArt(c); c.restore();
  hub(c); lifted(c, deck); doorLeaf(c); lifted(c, rail); c.restore();
}
