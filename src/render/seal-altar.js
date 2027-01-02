// src/render/seal-altar.js
// ─────────────────────────────────────────────────────────────
// 🔮 ภาพของมินิเกม "ปลดผนึกดาวแห่งความหวัง" (ด่าน 4 หุบเขากล้วยต้องคำสาป)
//   แท่นบูชาสลักตราราชากล้วย · ผลึกหมุนได้บนแท่นสามแบบ · วงเวทกับลูกแก้วผนึก · ลำแสง · เงาราชากล้วยในหมอก
//
// หิน มอส ลายทอง ใช้ตัวช่วยเดียวกับสิ่งกีดขวางของด่าน (valley-toon.js) จึงเป็นชุดเดียวกัน
// หน่วยภาพแบบ: 5 หน่วย = 1 px บนจอ (S = 0.2) · จุด (0, 0) = กลางฐานของชิ้นนั้น
// ─────────────────────────────────────────────────────────────
import { TAU, hash, spriteStore } from './banana-kit.js';
import { fill, lg, line, ovalPath, p2 } from './banana-toon.js';
import { leaf, part } from './jungle-toon.js';
import { INK, LIMEY, bush as bushAt, emblem, gild, horn, husk, moss, pebble, rock, spiral, stroke } from './valley-toon.js';
import { dot, puff } from './jungle.js';
import { drawBananaBoss, loadBananaBoss } from './bosses/banana.js';

const S = 0.2, K = 0.62, sprite = spriteStore(4);
const LIT = '#D9A0B9', PALE = '#EDBFCB', SHADE = 'rgba(94,52,82,.45)', CRACK = 'rgba(74,32,62,.7)';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** ภาพนิ่งหนึ่งชิ้น: กรอบ [ซ้าย, บน, กว้าง, สูง] เป็นหน่วยภาพแบบ */
function piece(key, [l, t, w, h], paint) { const im = sprite(key, w * S, h * S, (c) => { c.scale(S, S); c.translate(-l, -t); stroke(K, () => paint(c)); }); im.ox = l * S; im.oy = t * S; return im; }
const put = (c, im, x, y) => c.drawImage(im, x + im.ox, y + im.oy, im.lw, im.lh);

/** พุ่มที่โคน (ตัวช่วยของด่านรับเฉพาะพิกัดบวก จึงเลื่อนไปก่อน) */
const bush = (c, y, L) => { c.save(); c.translate(-1000, 0); bushAt(c, y, L.map(([a, ...q]) => [a + 1000, ...q])); c.restore(); };

// ── แท่นบูชา ──
/** ขั้นหิน: ผิวบนสว่าง หน้าเป็นก้อนเรียง */
function slab(c, l, r, t, b, seed = 0, lip = 26) {
  const w = r - l, d = `M${l + 12} ${t} L ${r - 14} ${t + 2} L ${r} ${t + lip} L ${r - 6} ${b - 6} Q ${r - 8} ${b} ${r - 20} ${b} L ${l + 18} ${b} Q ${l + 6} ${b} ${l + 5} ${b - 8} L ${l} ${t + lip}Z`;
  part(c, d, lg(c, 0, t, 0, b, '#B27A97', '#96607F', '#74435F'), (g) => {
    const n = Math.max(2, Math.round(w / 190));
    for (let i = 0; i < n; i++) { const x = l + i * w / n, q = w / n, r1 = hash(i * 3.7 + seed); if (r1 > 0.34) fill(g, `M${x + 10} ${t + lip + 6} L ${x + q - 12} ${t + lip + 6} L ${x + q - 20} ${b - 16} L ${x + 16} ${b - 12}Z`, r1 > 0.7 ? 'rgba(214,156,182,.34)' : 'rgba(94,52,82,.2)'); }
    for (let i = 1; i < n; i++) { const x = l + i * w / n + (hash(i * 5.1 + seed) - 0.5) * 46; line(g, `M${x + 8} ${t} L ${x} ${t + lip} L ${x + (hash(i + seed) - 0.5) * 18} ${b}`, CRACK, 7); line(g, `M${x + 9} ${t + lip + 4} L ${x + 10} ${b - 14}`, 'rgba(240,196,212,.35)', 5); }
    fill(g, `M${l - 9} ${b - (b - t) * 0.24} L ${r + 9} ${b - (b - t) * 0.24} L ${r + 9} ${b + 9} L ${l - 9} ${b + 9}Z`, 'rgba(84,40,74,.34)');
    fill(g, `M${l - 9} ${t - 9} L ${r + 9} ${t - 9} L ${r + 9} ${t + lip} L ${l - 9} ${t + lip}Z`, LIT); line(g, `M${l + 6} ${t + lip} L ${r - 6} ${t + lip}`, '#F6D2D8', 7);
  }, INK);
}
/** มงกุฎเล็กเหนือตรากล้วย */
const crown = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); part(c, 'M-44 26 L -56 -26 L -26 -4 L 0 -44 L 26 -4 L 56 -26 L 44 26Z', lg(c, 0, -40, 0, 26, '#FFE27A', '#FFC23E', '#EE9B24'), (g) => { fill(g, 'M-50 12 L 50 12 L 50 34 L -50 34Z', 'rgba(226,120,20,.6)'); line(g, 'M-44 -10 L -36 10', '#FFF6B8', 7); }, '#6A2E2C', 12); for (const [a, b, r] of [[-56, -30, 9], [0, -50, 11], [56, -30, 9]]) part(c, ovalPath(a, b, r, r), '#F6A8FF', null, '#6A2E2C', 9); c.restore(); };
/** เขากล้วยข้างแท่น โค้งขึ้นมาอุ้มลูกแก้ว (วาดข้างขวา ข้างซ้ายกลับด้าน) */
function sideHorn(c) {
  horn(c, 'M318 -398 C 418 -430 470 -520 446 -640 C 440 -690 414 -730 382 -756 C 372 -764 360 -754 364 -742 C 384 -690 378 -630 344 -578 C 318 -540 286 -510 254 -490Z', 'M330 -380 C 440 -430 478 -540 436 -668 C 424 -712 404 -744 372 -764 L 520 -760 L 520 -380Z', [[384, -560, 17, 22, 0.4], [350, -500, 14, 13, 0.6], [410, -630, 10, 17, 0.1], [398, -690, 7, 11, -0.3], [312, -476, 9, 9, 0]], -756, -398);
  husk(c, 'M236 -330 C 232 -400 226 -440 238 -488 C 256 -482 262 -466 268 -450 C 300 -470 330 -472 352 -498 C 366 -470 360 -440 344 -420 C 384 -430 410 -432 436 -456 C 446 -410 420 -360 372 -330Z', [['M244 -340 C 242 -400 236 -436 244 -474 C 256 -462 258 -446 266 -436 C 296 -448 322 -456 344 -478 C 340 -450 316 -436 290 -424 C 272 -400 268 -370 270 -330Z', '#CC8AAA'], ['M330 -330 C 340 -380 390 -410 440 -450 L 450 -320Z', 'rgba(80,36,68,.42)']], [], -490, -330);
}
function altar(c) {
  bush(c, 0, [[-640, -20, 34, 24], [-604, -40, 34, 32], [-566, -22, 30, 24], [-606, -14, 60, 18]]); bush(c, 0, [[584, -24, 34, 26], [622, -42, 32, 34], [660, -22, 32, 24], [622, -14, 62, 18]]);
  for (const f of [1, -1]) { c.save(); c.scale(f, 1); sideHorn(c); c.restore(); }
  // หัวแท่น: เสาตัน ปานปากบาน
  rock(c, 'M-262 -352 L 262 -352 L 236 -300 L 250 -164 L -250 -164 L -236 -300Z', 0, -352, 0, -164, [['M-262 -352 L 262 -352 L 246 -316 L -246 -316Z', 'rgba(80,36,68,.5)'], ['M-236 -300 L -150 -306 L -160 -170 L -246 -168Z', '#B77B98'], ['M160 -306 L 236 -300 L 250 -160 L 176 -160Z', SHADE]], ['M-150 -306 L -160 -166', 'M160 -306 L 176 -166', 'M-206 -250 L -160 -236']);
  slab(c, -308, 308, -408, -334, 3, 24);
  slab(c, -468, 468, -176, -84, 11, 28);
  slab(c, -612, 612, -92, -2, 5, 30);
  // ตราราชากล้วยกับลายก้นหอย
  crown(c, 0, -296, 0.78); emblem(c, 2, -218, 0.84); spiral(c, -186, -236, 0.62, 1); spiral(c, 186, -236, 0.62, -1);
  for (const f of [1, -1]) { c.save(); c.scale(f, 1); gild(c, 'M40 -118 L 150 -118 L 168 -140 L 372 -140', 11); gild(c, 'M96 -46 L 300 -46 L 318 -26 L 470 -26', 11); c.restore(); }
  // มอสไหลจากขอบ
  moss(c, 'M-318 -396 C -314 -420 -286 -432 -262 -430 C -244 -446 -210 -446 -196 -434 C -176 -442 -150 -438 -142 -424 C -150 -410 -180 -406 -196 -404 C -200 -384 -214 -372 -226 -378 C -232 -356 -240 -330 -252 -330 C -266 -332 -262 -362 -268 -376 C -282 -372 -320 -376 -318 -396Z', -440, -334, 'M-306 -402 C -290 -424 -262 -422 -244 -426 C -220 -440 -190 -434 -160 -424 C -190 -412 -214 -418 -230 -406 C -256 -396 -282 -400 -306 -402Z', 'M-270 -380 C -250 -390 -230 -384 -212 -388 L -236 -320 L -268 -330Z', LIMEY);
  moss(c, 'M474 -160 C 474 -184 448 -196 424 -194 C 408 -208 376 -206 364 -194 C 344 -198 322 -192 318 -178 C 330 -164 356 -164 372 -162 C 376 -140 392 -132 404 -138 C 408 -112 414 -96 424 -96 C 440 -98 434 -126 440 -140 C 456 -138 476 -144 474 -160Z', -204, -100, 'M462 -164 C 446 -186 420 -184 400 -188 C 376 -198 350 -190 334 -180 C 360 -170 380 -178 400 -168 C 426 -160 446 -160 462 -164Z', 'M440 -144 C 424 -152 404 -146 388 -150 L 412 -90 L 440 -96Z', LIMEY);
  moss(c, 'M-618 -78 C -616 -102 -588 -112 -562 -108 C -546 -122 -514 -120 -500 -108 C -482 -112 -462 -104 -460 -92 C -472 -78 -496 -78 -510 -76 C -514 -54 -530 -46 -542 -54 C -548 -30 -556 -14 -568 -16 C -582 -18 -576 -46 -582 -58 C -596 -54 -620 -60 -618 -78Z', -118, -16, 'M-606 -82 C -590 -104 -562 -100 -544 -104 C -520 -114 -496 -106 -476 -96 C -500 -84 -522 -92 -540 -84 C -566 -76 -590 -78 -606 -82Z', 'M-582 -62 C -566 -70 -548 -64 -530 -68 L -556 -8 L -584 -16Z', LIMEY);
  // แท่นแสงแรก (ผลึกต้นทางวางบนนี้ — วาดสดเพราะติดไฟทีหลัง)
  rock(c, 'M-469 -238 L -361 -238 L -373 -206 L -367 -172 L -463 -172 L -457 -206Z', -415, -240, -415, -172, [['M-469 -238 L -361 -238 L -369 -216 L -461 -216Z', PALE], ['M-405 -214 L -365 -214 L -365 -168 L -395 -168Z', SHADE]], []);
  pebble(c, -676, 0, 74, 46); pebble(c, 690, 0, 92, 58); pebble(c, 540, 6, 60, 34); pebble(c, -520, 8, 66, 36);
}
export const ALTAR = { x: 640, orb: [640, 176], r: 44, source: [557, 262] };
export function drawAltar(c, x, y) { put(c, piece('altar', [-740, -790, 1500, 820], altar), x, y); }

// ── แท่นวางผลึก ──
/** ง่ามหินรับวงแหวน (0,0 = กลางผลึก) */
function fork(c, y) {
  part(c, `M-150 -40 C -196 40 -170 ${y - 30} -84 ${y} L 84 ${y} C 170 ${y - 30} 196 40 150 -40 C 146 -56 122 -52 120 -36 C 136 60 96 124 0 126 C -96 124 -136 60 -120 -36 C -122 -52 -146 -56 -150 -40Z`, lg(c, 0, -50, 0, y, '#FFD75E', '#F3AE38', '#C97B26'), (g) => { line(g, `M-140 -30 C -170 50 -130 120 -60 ${y - 26}`, '#FFF0A0', 11); fill(g, `M20 126 C 110 110 140 40 128 -40 L 210 -40 L 170 ${y} L 0 ${y}Z`, 'rgba(204,108,24,.45)'); }, INK);
}
const PED = {
  /** แท่นหินบนพื้น */
  low: { box: [-260, -70, 520, 640], paint(c) {
    const b = 530; bush(c, b, [[-176, b - 22, 32, 24], [-140, b - 42, 32, 32], [-104, b - 24, 30, 24], [-140, b - 14, 60, 18]]); fork(c, 206);
    rock(c, `M-104 250 L 104 250 L 96 ${b - 110} L 120 ${b - 70} L -120 ${b - 70} L -96 ${b - 110}Z`, 0, 250, 0, b - 70, [[`M-104 250 L -30 250 L -40 ${b - 70} L -120 ${b - 70}Z`, '#B77B98'], [`M44 250 L 110 250 L 120 ${b - 70} L 56 ${b - 70}Z`, SHADE], ['M-110 240 L 110 240 L 104 276 L -104 276Z', 'rgba(80,36,68,.45)']], [`M-92 366 L -52 380 L -58 430`]);
    slab(c, -136, 136, 194, 256, 2, 22); slab(c, -156, 156, b - 84, b - 2, 9, 24); spiral(c, 0, 356, 0.84, 1);
    pebble(c, 176, b, 70, 46); moss(c, 'M52 206 C 54 186 78 180 92 184 C 108 174 136 178 142 196 C 146 214 134 224 126 220 C 124 244 118 262 110 260 C 98 258 104 234 98 222 C 84 226 54 224 52 206Z', 176, 262, 'M62 204 C 76 186 106 188 134 200 C 110 212 84 212 62 204Z', 'M100 222 L 126 218 L 114 266Z', LIMEY);
  } },
  /** เกาะหินลอย */
  isle: { box: [-300, -70, 600, 470], paint(c) {
    leaf(c, -150, 270, -236, 330, 24, 2, 4); leaf(c, 150, 270, 232, 336, 24, 2, 4); leaf(c, 120, 290, 160, 372, 22, 1, 4);
    rock(c, 'M-196 236 L 200 236 L 168 300 L 104 316 L 74 366 L 10 384 L -46 356 L -98 326 L -164 304Z', 0, 236, 0, 384, [['M-196 236 L -80 236 L -110 312 L -166 300Z', '#A66E93'], ['M20 250 L 96 260 L 74 340 L 12 380 L -20 320Z', '#9C6486'], ['M100 240 L 204 240 L 160 306 L 104 318Z', SHADE], ['M-98 326 L -30 340 L 10 390 L -60 380Z', SHADE]], ['M-80 244 L -110 312', 'M100 250 L 104 312', 'M20 256 L -20 320 L 10 380']);
    fork(c, 200); slab(c, -210, 214, 190, 254, 6, 26); gild(c, 'M-140 240 L -60 240', 10); gild(c, 'M62 240 L 142 240', 10);
    moss(c, 'M-226 214 C -222 190 -196 182 -176 186 C -160 172 -128 174 -116 186 C -98 184 -84 192 -86 204 C -100 216 -122 214 -134 216 C -138 236 -152 244 -164 238 C -168 262 -176 280 -186 278 C -200 274 -194 248 -200 234 C -212 236 -228 230 -226 214Z', 176, 280, 'M-214 210 C -200 190 -176 192 -158 188 C -136 180 -112 186 -98 198 C -130 204 -150 200 -166 210 C -184 216 -200 214 -214 210Z', 'M-200 232 C -184 222 -166 228 -150 224 L -174 284 L -200 274Z', LIMEY);
  } },
  /** เสาหินสูง */
  tall: { box: [-300, -70, 600, 1066], paint(c) {
    const b = 960; bush(c, b, [[118, b - 24, 34, 26], [156, b - 44, 34, 34], [196, b - 24, 32, 26], [156, b - 14, 64, 18]]); fork(c, 206);
    rock(c, `M-96 250 L 96 250 L 88 300 L 100 ${b - 140} L 118 ${b - 90} L -118 ${b - 90} L -100 ${b - 140} L -88 300Z`, 0, 250, 0, b - 90, [[`M-96 250 L -34 250 L -44 ${b - 90} L -118 ${b - 90}Z`, '#B77B98'], [`M44 250 L 100 250 L 118 ${b - 90} L 56 ${b - 90}Z`, SHADE], ['M-100 240 L 100 240 L 94 280 L -94 280Z', 'rgba(80,36,68,.45)']], ['M-88 420 L -40 432 L -46 470', 'M96 560 L 52 548', `M-98 ${b - 230} L -30 ${b - 214}`]);
    slab(c, -106, 106, 474, 532, 4, 20); slab(c, -130, 130, 194, 256, 2, 22); slab(c, -166, 166, b - 104, b - 2, 9, 26);
    spiral(c, 0, 366, 0.84, 1); emblem(c, 0, 664, 0.72); gild(c, `M-70 ${b - 160} L 70 ${b - 160}`, 11);
    pebble(c, -190, b, 84, 52); pebble(c, -128, b + 4, 50, 28); moss(c, 'M-122 208 C -120 186 -98 178 -82 182 C -66 172 -40 176 -34 190 C -30 206 -44 214 -56 212 C -60 236 -68 252 -78 250 C -90 246 -84 226 -90 216 C -104 220 -122 222 -122 208Z', 174, 252, 'M-112 206 C -98 186 -70 184 -44 194 C -66 206 -92 208 -112 206Z', 'M-90 216 L -58 212 L -76 256Z', LIMEY);
  } },
};
export const PED_FOOT = { low: 530 * S, tall: 960 * S };
export function drawPedestal(c, kind, x, y) { put(c, piece('ped-' + kind, PED[kind].box, PED[kind].paint), x, y); }

// ── ผลึกหมุนได้ ──  ปลายแหลมชี้ +x = ทางที่แสงออก
function crystal(c, gold) {
  const P = 'M176 0 L 84 -74 L -44 -84 L -128 -44 L -150 0 L -128 44 L -44 84 L 84 74Z', T = gold ? ['#FFF3A8', '#FFC93E', '#EE8E1C'] : ['#E9A6FF', '#B45CE8', '#7430B4'];
  part(c, P, lg(c, 0, -84, 0, 84, ...T), (g) => {
    fill(g, 'M176 0 L 84 -74 L 62 -26 L 70 0Z', gold ? '#FFE466' : '#D68CFA'); fill(g, 'M176 0 L 84 74 L 62 26 L 70 0Z', gold ? '#F59A1E' : '#8C3FD0');
    fill(g, 'M84 -78 L -44 -88 L -40 -30 L 62 -26Z', gold ? '#FFF8C8' : '#F6D0FF'); fill(g, 'M-44 -88 L -132 -46 L -96 0 L -40 -30Z', gold ? '#FFD95A' : '#CB7EF4');
    fill(g, 'M-132 -46 L -154 0 L -132 46 L -96 0Z', gold ? '#FFB62E' : '#A24EDC'); fill(g, 'M-44 88 L -132 46 L -96 0 L -40 30Z', gold ? '#EE8A1A' : '#7A34BE'); fill(g, 'M84 78 L -44 88 L -40 30 L 62 26Z', gold ? '#F7A426' : '#9446D6');
    fill(g, 'M62 -26 L 70 0 L 62 26 L -40 30 L -96 0 L -40 -30Z', gold ? '#FFD74C' : '#B964EE');
    for (const d of ['M172 0 L 70 0', 'M84 -74 L 62 -26', 'M84 74 L 62 26', 'M-44 -84 L -40 -30', 'M-44 84 L -40 30', 'M-96 0 L -148 0', 'M-128 -44 L -96 0 L -128 44', 'M62 -26 L 70 0 L 62 26 L -40 30 L -96 0 L -40 -30Z']) line(g, d, gold ? 'rgba(255,252,214,.9)' : 'rgba(255,232,255,.8)', 6);
    // ลายเวท: ลูกศรก้นหอยชี้ไปทางปลาย
    const glyph = 'M-52 8 C -56 -18 -22 -22 -20 0 C -20 12 -36 12 -36 2 M-18 0 L 36 0 M 18 -15 L 38 0 L 18 15'; line(g, glyph, gold ? 'rgba(206,104,10,.75)' : 'rgba(84,28,140,.7)', 13); line(g, glyph, gold ? '#FFFBE0' : '#FBE4FF', 6);
    line(g, 'M70 -62 L -34 -72', 'rgba(255,255,255,.85)', 8);
  }, gold ? '#6A2A10' : '#3E1440');
}
const RING = 122;
/** วงแหวนทอง + หมุดบอกทิศที่หมุนไปได้ (มุมเป็นเรเดียน) */
function ring(c, dirs) {
  const R = RING, p = new Path2D(); p.arc(0, 0, R + 17, 0, TAU); p.arc(0, 0, R - 15, 0, TAU, true);
  part(c, p, lg(c, 0, -R, 0, R, '#FFE07A', '#F2AE3A', '#B9682A'), (g) => { g.strokeStyle = '#FFF4B4'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R + 9, -2.7, -0.5); g.stroke(); g.strokeStyle = 'rgba(140,66,24,.55)'; g.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * (R - 6), Math.sin(a) * (R - 6)); g.lineTo(Math.cos(a) * (R + 6), Math.sin(a) * (R + 6)); g.stroke(); } }, INK, 14);
  for (const a of dirs) { c.save(); c.rotate(a); c.translate(R + 8, 0); part(c, 'M34 0 L 0 -25 L -20 0 L 0 25Z', lg(c, 0, -24, 0, 24, '#FFF2FF', '#E6B0FF', '#A95FE0'), (g) => fill(g, 'M34 0 L 0 -25 L -20 0Z', 'rgba(255,255,255,.55)'), INK, 12); c.restore(); }
}
const GOLD = () => dot('255,206,104', 'sgold'), CORE = () => dot('255,250,214', 'score'), VIO = () => dot('186,112,255', 'svio');
/**
 * ผลึกหนึ่งอัน · a = มุมที่ชี้ตอนนี้ · dirs = มุมที่หมุนไปได้ · gold 0..1 = เนื้อเป็นสีทองแค่ไหน
 * lit = แสงวิ่งผ่านอยู่ · hot = ชี้/แตะอยู่ · jolt = เพิ่งหมุนเสร็จ (เด้งนิด) · curse = เรืองม่วงตอนผนึกปิด
 */
export function drawCrystal(c, i, x, y, { a, dirs, gold = 0, lit = 0, hot = 0, jolt = 0, curse = 0, tick = 0 }) {
  const breath = 0.5 + 0.5 * Math.sin(tick * 0.07 + i * 2);
  puff(c, VIO(), x, y, 62 + 40 * curse, 62 + 40 * curse, Math.min(1, 0.4 + 0.2 * breath + 0.6 * curse) * (1 - gold)); if (gold > 0.01) { puff(c, GOLD(), x, y, 76, 76, gold * (0.6 + 0.14 * breath)); puff(c, CORE(), x, y, 40, 40, gold * 0.5); } c.globalAlpha = 1;
  put(c, piece('ring' + i, [-190, -190, 380, 380], (g) => ring(g, dirs)), x, y);
  const k = 1 + 0.08 * jolt + 0.04 * hot; c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); const box = [-180, -110, 380, 220];
  put(c, piece('gem', box, (g) => crystal(g, false)), 0, 0); if (gold > 0.01) { c.globalAlpha = gold; put(c, piece('gemGold', box, (g) => crystal(g, true)), 0, 0); c.globalAlpha = 1; } c.restore();
  if (curse > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; puff(c, VIO(), x, y, 52, 52, 0.75 * curse * (0.7 + 0.3 * Math.sin(tick * 0.5))); c.restore(); }
  if (lit > 0.01 || hot > 0.01) { c.save(); c.globalCompositeOperation = 'lighter'; puff(c, CORE(), x, y, 30, 30, 0.34 * lit * (0.8 + 0.2 * breath) + 0.16 * hot); c.restore(); }
}
/** ลูกศรโค้งรอบผลึก ชวนให้แตะ (k 0..1 = ความชัด) */
export function drawTurnHint(c, x, y, tick, k) {
  if (k <= 0.01) return; c.save(); c.translate(x, y); c.globalAlpha = k; c.rotate(tick * 0.035); c.lineCap = 'round';
  for (const s of [0, Math.PI]) { c.save(); c.rotate(s); for (const [col, w] of [['rgba(96,40,140,.55)', 8], ['#FFFFFF', 4.4]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, 45, 0.2, 1.8); c.stroke(); c.save(); c.rotate(1.86); c.translate(45, 0); c.lineJoin = 'round'; c.lineWidth = w * 0.7; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8, -3); c.lineTo(0, 9); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.restore(); }
  c.restore();
}
/** ผลึกต้นทางบนแท่นบูชา (k 0..1 = ติดไฟแค่ไหน) */
export function drawSource(c, x, y, k, tick) {
  if (k > 0.01) { puff(c, GOLD(), x, y, 58 + 5 * Math.sin(tick * 0.1), 58, 0.8 * k); puff(c, CORE(), x, y, 30, 30, 0.6 * k); c.globalAlpha = 1; }
  const shape = (gold) => (g) => part(g, 'M0 -96 L 50 -42 L 44 24 L 0 62 L -44 24 L -50 -42Z', lg(g, 0, -96, 0, 62, ...(gold ? ['#FFF6B4', '#FFCB42', '#EE8E1C'] : ['#8E6A9C', '#66477A', '#43294F'])), (q) => { fill(q, 'M0 -96 L 50 -42 L 14 -26 L -14 -26Z', gold ? '#FFFBDA' : '#A98AB6'); fill(q, 'M50 -42 L 44 24 L 0 62 L 14 -26Z', gold ? 'rgba(238,132,18,.7)' : 'rgba(46,24,60,.5)'); line(q, 'M-50 -42 L -14 -26 L 0 58 L 14 -26 L 50 -42 M -14 -26 L 14 -26', gold ? '#FFFCE0' : 'rgba(226,196,236,.5)', 6); }, INK, 14);
  put(c, piece('src0', [-80, -120, 160, 200], shape(false)), x, y); if (k > 0.01) { c.globalAlpha = k; put(c, piece('src1', [-80, -120, 160, 200], shape(true)), x, y); c.globalAlpha = 1; }
}

// ── ลำแสง ──
/** เส้นแสงจาก (x0,y0) ไป (x1,y1) ยาว u ส่วน · gold = เชื่อมถูก / ม่วง = เบี่ยงทิ้ง จางหายที่ปลาย */
export function drawBeam(c, x0, y0, x1, y1, u, a, gold, tick) {
  if (u <= 0.005 || a <= 0.01) return; const L = Math.hypot(x1 - x0, y1 - y0) * u, r = Math.atan2(y1 - y0, x1 - x0), w = 1 + 0.1 * Math.sin(tick * 0.31);
  c.save(); c.translate(x0, y0); c.rotate(r); c.globalAlpha = a; c.lineCap = 'round';
  const fade = (rgb, q) => { if (gold) return `rgba(${rgb},${q})`; const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(${rgb},${q})`); g.addColorStop(0.45, `rgba(${rgb},${q * 0.6})`); g.addColorStop(1, `rgba(${rgb},0)`); return g; };
  for (const [rgb, q, t] of gold ? [['255,190,70', 0.2, 26], ['255,196,64', 0.42, 15], ['255,226,110', 0.95, 8.4], ['255,255,236', 1, 3.8]] : [['168,90,255', 0.18, 22], ['176,96,255', 0.4, 12], ['222,164,255', 0.9, 5.6], ['255,240,255', 0.9, 2.2]]) { c.strokeStyle = fade(rgb, q); c.lineWidth = t * w; c.beginPath(); c.moveTo(0, 0); c.lineTo(L, 0); c.stroke(); }
  if (gold) for (let i = 0; i < L / 34; i++) { const p = ((i * 34 + tick * 3.2) % (L + 1)), y = 6.5 * Math.sin(i * 2.3 + tick * 0.12), k = 2.6 * Math.sin(Math.PI * p / L) + 0.4; c.fillStyle = i % 3 ? '#FFFFFF' : '#FFE27A'; spark(c, p, y, k * 1.7); }
  c.restore();
  if (gold) { puff(c, CORE(), x0 + Math.cos(r) * L, y0 + Math.sin(r) * L, 17, 17, 0.9 * a); c.globalAlpha = 1; }
}
/** ประกายสี่แฉก */
export function spark(c, x, y, r, rot = 0) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + rot, q = i % 2 ? r * 0.3 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); }

// ── วงเวทกับลูกแก้ว ──
const CIRCLE = 74;
const circle = () => sprite('circle', 164, 164, (c) => {
  c.translate(82, 82); c.lineCap = c.lineJoin = 'round';
  const ink = (w, col, f) => { c.strokeStyle = col; c.lineWidth = w; f(); };
  const shape = () => { for (const r of [CIRCLE, 63]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } for (let i = 0; i < 8; i++) { c.save(); c.rotate(i / 8 * TAU); c.translate(0, -68.5); c.beginPath(); if (i % 2) { c.moveTo(-4, 0); c.quadraticCurveTo(0, 5, 5, -3); c.quadraticCurveTo(1, 1, -4, 0); } else { c.moveTo(0, -4); c.lineTo(3, 0); c.lineTo(0, 4); c.lineTo(-3, 0); c.closePath(); } c.stroke(); c.restore(); } for (const o of [0, Math.PI / 4]) { c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(Math.cos(i / 4 * TAU + o) * 63, Math.sin(i / 4 * TAU + o) * 63); c.closePath(); c.stroke(); } };
  ink(9, 'rgba(160,70,255,.16)', shape); ink(5, 'rgba(178,88,255,.4)', shape); ink(2, '#F2CCFF', shape);
}, 3);
/** วงเวทม่วง: k 0..1 = กางออก · gold = พลังทองไหลเข้า */
export function drawCircle(c, x, y, k, tick, gold = 0, dark = 0) {
  if (k <= 0.01) return; puff(c, VIO(), x, y, 120 * k, 120 * k, 0.66 * (1 - gold * 0.6)); if (gold > 0) puff(c, GOLD(), x, y, 130, 130, 0.7 * gold); c.globalAlpha = 1;
  const im = circle(); for (const [s, v, a] of [[1, 0.012, 1], [0.76, -0.018, 0.7]]) { c.save(); c.translate(x, y); c.rotate(tick * v); c.scale(s * k, s * k); c.globalAlpha = a * Math.min(1, k * 1.4) * (1 - dark * 0.4); c.drawImage(im, -82, -82, 164, 164); c.restore(); }
}
const CRACKS = ['M-6 -44 L 4 -30 L -8 -16 L 6 -4 L -4 12', 'M6 -4 L 22 2 L 30 -8 L 43 -4', 'M-4 12 L 8 24 L 2 43', 'M-8 -16 L -26 -10 L -42 -14', 'M-4 12 L -22 18 L -32 32', 'M22 2 L 28 18 L 38 22'];
/** ลูกแก้วผนึก: r รัศมี · crack 0..1 รอยร้าวสีทอง · back/front แยกชั้นให้ดาวอยู่ตรงกลาง */
export function drawOrb(c, x, y, r, { front = false, k = 1, crack = 0, tick = 0 }) {
  if (k <= 0.01) return; c.save(); c.translate(x, y); const s = r / 44; c.scale(s, s); c.globalAlpha = k;
  if (!front) { const g = c.createRadialGradient(-10, -14, 4, 0, 0, 44); g.addColorStop(0, 'rgba(206,150,255,.62)'); g.addColorStop(0.6, 'rgba(136,66,214,.66)'); g.addColorStop(1, 'rgba(84,30,150,.82)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { const a = tick * 0.03 + i * 2.1; puff(c, VIO(), Math.cos(a) * 18, Math.sin(a * 1.3) * 16, 22, 16, 0.7 * k); } }
  else {
    const g = c.createRadialGradient(0, 0, 26, 0, 0, 44); g.addColorStop(0, 'rgba(176,100,255,0)'); g.addColorStop(0.7, 'rgba(176,100,255,.28)'); g.addColorStop(1, 'rgba(236,190,255,.8)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.fill();
    if (crack > 0.01) { c.save(); c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.clip(); c.lineCap = c.lineJoin = 'round'; CRACKS.forEach((d, i) => { const q = clamp(crack * 6 - i); if (!q) return; const p = p2(d); c.setLineDash([80 * q, 200]); for (const [col, w] of [['rgba(255,190,60,.4)', 9], ['#FFD24A', 4.6], ['#FFFFF0', 2]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(p); } }); c.setLineDash([]); c.restore(); }
    c.strokeStyle = '#4A1870'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.78)'; c.beginPath(); c.ellipse(-19, -22, 10, 5.4, -0.75, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-29, -9, 2.8, 4.4, 0.4, 0, TAU); c.fill(); c.strokeStyle = 'rgba(250,220,255,.7)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 36, 0.5, 1.5); c.stroke();
  }
  c.restore();
}
/** เศษแก้วเวทที่แตกกระจาย (s = ขนาด) */
export function drawShard(c, x, y, s, rot, gold) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = gold ? '#FFD24A' : '#B665F0'; c.strokeStyle = gold ? '#8A4210' : '#4A1870'; c.lineWidth = 1.6 / Math.max(0.5, s); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, 4); c.lineTo(0, -8); c.lineTo(7, 2); c.lineTo(1, 6); c.closePath(); c.fill(); c.stroke(); c.fillStyle = gold ? '#FFF6BC' : '#EBC2FF'; c.beginPath(); c.moveTo(-4, 3); c.lineTo(0, -6); c.lineTo(1, 2); c.closePath(); c.fill(); c.restore(); }

// ── เงาราชากล้วย ──
let king = null;
const KING = { w: 160, top: 108, foot: 6 };      // กรอบภาพเงาในหน่วยของบอส (บอสสูง ~96 · จุดยืน = กลางล่าง)
/** เตรียมเงา: ย้อมบอสเป็นสีม่วงหมอก ย่อจนเล็กแล้วขยายทีละสองเท่า ขอบจึงนุ่มเหมือนมองผ่านหมอก (ไม่ใช้ filter เพราะ iPhone ไม่มี) */
export function warmKing() {
  if (king) return Promise.resolve();
  return loadBananaBoss().then(() => {
    const H = KING.top + KING.foot, mk = (k, from) => { const v = document.createElement('canvas'); v.width = Math.round(KING.w * k); v.height = Math.round(H * k); const c = v.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; if (from) c.drawImage(from, 0, 0, v.width, v.height); return v; };
    const big = mk(4), g = big.getContext('2d'); drawBananaBoss(g, KING.w * 2, KING.top * 4, 4, { state: 'idle', st: 0, t: 0.6 });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; const s = g.createLinearGradient(0, 0, 0, big.height); for (const [q, col] of [[0, '#2A0F4E'], [0.5, '#38175F'], [0.8, 'rgba(64,30,108,.72)'], [1, 'rgba(92,52,146,0)']]) s.addColorStop(q, col); g.fillStyle = s; g.fillRect(0, 0, big.width, big.height);
    let q = mk(2, big); for (const k of [1, 0.55, 1.1, 2.2]) q = mk(k, q); king = q;
  }).catch(() => { /* ไม่มีภาพบอส ฉากยังเล่นต่อได้ */ });
}
/** (x, y) = จุดยืน · s = กี่ px ต่อหน่วยบอส · k = เห็นชัดแค่ไหน · eyes 0..1 = ตากับรอยยิ้มเรือง */
export function drawKing(c, x, y, s, k, eyes, tick) {
  if (!king || k <= 0.01) return; const X = x + 4 * Math.sin(tick * 0.02), br = 1 + 0.012 * Math.sin(tick * 0.035);
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  puff(c, VIO(), X, y - 52 * s, 96 * s, 74 * s, 0.7 * k); c.globalAlpha = 0.9 * k; c.drawImage(king, X - (KING.w / 2) * s, y - KING.top * s * br, KING.w * s, (KING.top * br + KING.foot) * s);
  // หมอกพาดทับช่วงล่าง ให้เห็นไม่ครบทั้งตัว
  for (let i = 0; i < 6; i++) { const q = i / 5; puff(c, dot('190,156,238', 'smist'), X + Math.sin(tick * 0.012 + i * 2.2) * 22 * s + (i % 2 ? 24 : -24) * s, y - s * q * 34, s * (62 - q * 12), s * 11, 0.72 * k); }
  if (eyes > 0.01) {
    c.translate(X, y); c.scale(s, s * br); const a = eyes * (0.88 + 0.12 * Math.sin(tick * 0.17));
    for (const [ex, ey] of [[-34.5, -49.4], [-18.4, -53]]) puff(c, dot('255,150,40', 'seye'), ex, ey, 13, 10, a); puff(c, dot('255,150,40', 'seye'), -24, -42, 24, 12, 0.6 * a);
    c.globalAlpha = a; for (const [d, col, w] of [['M-40.5 -54 Q -36 -50.6 -29.4 -49 Q -31 -45.6 -35.4 -46.4 Q -39.4 -48 -40.5 -54Z M-14 -59.6 Q -16.6 -54.4 -23 -50.4 Q -20.4 -47.6 -16.6 -50 Q -12.6 -53.6 -14 -59.6Z', '#FFE884']]) { c.fillStyle = col; c.strokeStyle = '#FFB02E'; c.lineWidth = 0.9; c.lineJoin = 'round'; const p = p2(d); c.stroke(p); c.fill(p); }
    c.globalAlpha = 0.72 * a; c.strokeStyle = '#FFC24A'; c.lineWidth = 1.3; c.lineCap = 'round'; c.stroke(p2('M-38.6 -44 L -34 -39.4 L -32.6 -43.4 L -28 -37.6 L -25.6 -42.4 L -21 -38.4 L -18.6 -44 L -14 -42.6 L -13.4 -49 L -9.6 -50.4'));
  }
  c.restore(); c.globalAlpha = 1;
}
export function warmSeal(dirs) { const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = cv.height = 8; drawAltar(c, 0, 0); for (const k in PED) drawPedestal(c, k, 0, 0); dirs.forEach((d, i) => drawCrystal(c, i, 0, 0, { a: 0, dirs: d, gold: 1 })); drawSource(c, 0, 0, 1, 0); circle(); return warmKing(); }
