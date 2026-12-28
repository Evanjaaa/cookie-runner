// src/render/river-toon.js
// ─────────────────────────────────────────────────────────────
// 🌊 ภาพสิ่งกีดขวางกับแท่นของด่าน 3 "เส้นทางหลบหนีริมแม่น้ำ" ชุดที่ผู้ใช้ออกแบบ (28 ธ.ค. 2026)
//   บนพื้น 4 ชิ้น + สายน้ำพุ่ง (ขยับเอง) · หมอบลอด 3 ชิ้น · แท่น 3 แบบ · แอ่งน้ำลึก = หลุมของด่านนี้
//
// ใช้วิธีเดียวกับชุดด่าน 1–2: จุดพิกัด = พิกัดบนภาพแบบที่ซูม 1.5 เท่า แล้วค่อยย่อลงกล่องชน
// ลำดับทุกชิ้น: ระบายเนื้อ → แสงเงาใน clip → เส้นขอบทับท้ายสุด (แสงจึงไม่มีทางเลยเส้น)
// ของที่ยื่นมาเหนือหัว (คาน เถา กิ่ง) มีเสา/ผา/ลำต้นยืนถึงพื้นเสมอ ไม่มีชิ้นไหนลอย
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, HAZARD } from '../config.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { lg, fill, line, oval, ovalPath, boxPath } from './banana-toon.js';
import { heart, inked, leaf, moss, part, tube } from './jungle-toon.js';

const R_INK = '#20393B', AQUA_INK = '#128FA3', W_INK = '#3E1F0B';
const BARK = ['#8A4A1E', '#C2763A', '#EBAC66'], ROPE = ['#BE8D4C', '#EFD59B', '#FFF4D2'], CREEP = ['#1F6E2C', '#41A23A', '#97D246'];

// ── ชิ้นส่วนร่วม ──
/** หินมน: d = รูปทรง · sh = เงา · hl = จุดแสง [x, y, rx, ry, เอียง] */
function stone(c, d, y0, y1, sh, hl) {
  part(c, d, lg(c, 0, y0, 0, y1, '#CFC5BD', '#B0A4A0', '#93888A'), (g) => { if (sh) fill(g, sh, 'rgba(96,86,96,.5)'); if (hl) { const [x, y, a, b, r] = hl; oval(g, x, y, a, b, r, '#F1EAE3'); } }, R_INK);
}
/** หินก้อนเล็กที่โคนเสา */
const pebble = (c, x, y, rx, ry) => stone(c, `M${x - rx} ${y} C ${x - rx * 1.02} ${y - ry * 0.8} ${x - rx * 0.5} ${y - ry * 1.9} ${x} ${y - ry * 1.9} C ${x + rx * 0.6} ${y - ry * 1.9} ${x + rx * 1.04} ${y - ry * 0.7} ${x + rx} ${y} C ${x + rx} ${y + ry * 0.3} ${x - rx} ${y + ry * 0.3} ${x - rx} ${y}Z`, y - ry * 1.9, y, `M${x - rx} ${y - ry * 0.4} C ${x - rx * 0.3} ${y - ry * 0.1} ${x} ${y - ry * 0.9} ${x + rx * 0.5} ${y - ry} L ${x + rx * 1.1} ${y - ry} L ${x + rx * 1.1} ${y + ry} L ${x - rx} ${y + ry}Z`, [x - rx * 0.32, y - ry * 1.32, rx * 0.24, ry * 0.26, -0.4]);
/** หยดน้ำ/กลีบน้ำกระเซ็น: จากโคน (x,y) เอียง a ยาว L */
function petal(c, x, y, a, L, w) {
  c.save(); c.translate(x, y); c.rotate(a);
  part(c, `M0 6 C ${-w * 0.5} ${-L * 0.2} ${-w * 1.1} ${-L * 0.62} ${-w * 0.9} ${-L * 0.82} C ${-w * 0.7} ${-L * 1.04} ${w * 0.7} ${-L * 1.04} ${w * 0.9} ${-L * 0.82} C ${w * 1.1} ${-L * 0.62} ${w * 0.5} ${-L * 0.2} 0 6Z`, lg(c, 0, -L, 0, 0, '#7FF1EC', '#33D6DC', '#1FC2D0'), (g) => oval(g, -w * 0.2, -L * 0.72, w * 0.28, L * 0.17, 0.1, '#F4FFFF'), AQUA_INK, 11);
  c.restore();
}
const splash = (c, x, y, list) => { for (const [a, L, w] of list) petal(c, x, y, a, L, w); };
function drop(c, x, y, r, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a);
  part(c, `M0 ${-r * 1.7} C ${r * 0.4} ${-r * 0.9} ${r} ${-r * 0.4} ${r} ${r * 0.2} C ${r} ${r * 1.1} ${-r} ${r * 1.1} ${-r} ${r * 0.2} C ${-r} ${-r * 0.4} ${-r * 0.4} ${-r * 0.9} 0 ${-r * 1.7}Z`, lg(c, 0, -r * 1.6, 0, r, '#B6FAF6', '#3BDADF', '#1FBFD0'), (g) => oval(g, -r * 0.34, r * 0.06, r * 0.24, r * 0.4, 0.3, '#FFFFFF'), AQUA_INK, 9); c.restore();
}
/** กอหญ้าสดห้าแฉกที่พื้น */
const LIME = ['#58B32C', '#A2DB2E', '#DDF24E'];
const tuft = (c, x, y, k = 1) => {
  for (const [a, L, w] of [[-1.2, 74, 17], [1.18, 72, 17], [-0.62, 84, 20], [0.64, 82, 20], [0, 88, 21]]) {
    c.save(); c.translate(x + a * 11 * k, y); c.rotate(a); c.scale(k, k);
    part(c, `M0 8 C ${-w * 0.5} ${-L * 0.12} ${-w * 1.15} ${-L * 0.42} ${-w * 0.72} ${-L * 0.72} C ${-w * 0.5} ${-L * 0.88} ${-w * 0.16} ${-L} 0 ${-L} C ${w * 0.16} ${-L} ${w * 0.5} ${-L * 0.88} ${w * 0.72} ${-L * 0.72} C ${w * 1.15} ${-L * 0.42} ${w * 0.5} ${-L * 0.12} 0 8Z`, lg(c, 0, 8, 0, -L, ...LIME), (g) => fill(g, `M${w * 0.1} 10 C ${w * 0.3} ${-L * 0.4} ${w * 0.3} ${-L * 0.7} 0 ${-L} L ${w * 2} ${-L} L ${w * 2} 10Z`, 'rgba(52,140,36,.32)'), '#2F6A1C', 10);
    c.restore();
  }
};
/** ลายไม้ */
const grain = (g, list, col = 'rgba(84,38,10,.45)', w = 6) => { for (const d of list) line(g, d, col, w); };
/** หน้าตัดไม้ เห็นวงปี */
function cut(c, x, y, rx, ry, rot = 0, ink = W_INK) {
  part(c, ovalPath(x, y, rx, ry, rot), lg(c, x - rx, y - ry, x + rx, y + ry, '#FFE3AE', '#FBCB84', '#EBAA5C'), (g) => { for (const k of [0.68, 0.38]) line(g, ovalPath(x, y, rx * k, ry * k, rot), 'rgba(196,122,56,.8)', Math.max(4, rx * 0.09)); oval(g, x, y, rx * 0.14, ry * 0.14, rot, '#C98544'); }, ink, 12);
}
/** เสาหินก่อเป็นก้อน ๆ ในกรอบ d */
function wall(c, d, x0, x1, y0, y1, seed) {
  part(c, d, lg(c, x0, 0, x1, 0, '#8D8280', '#7C7274', '#655C62'), (g) => {
    const w = x1 - x0; let y = y0 + 10, i = 0;
    while (y < y1) { const h = 62 + hash(i * 3.1 + seed) * 34, cutX = x0 + w * (0.4 + hash(i * 5.7 + seed) * 0.24); for (const [a, b, o] of [[x0 - 14, cutX - 5, 0], [cutX + 5, x1 + 14, h * 0.36]]) { const m = (b - a) * 0.16; fill(g, `M${a + m} ${y + o} L ${b - m * 1.4} ${y + o + 4} L ${b} ${y + o + h * 0.3} L ${b - m * 0.4} ${y + o + h * 0.84} L ${b - m * 2} ${y + o + h - 8} L ${a + m * 0.8} ${y + o + h - 10} L ${a} ${y + o + h * 0.5}Z`, ['#B9A89C', '#A6989A', '#C4B1A0'][(i + (o ? 1 : 0)) % 3]); fill(g, `M${a + m} ${y + o} L ${b - m * 1.4} ${y + o + 4} L ${b - m * 2.4} ${y + o + h * 0.34} L ${a + m * 1.2} ${y + o + h * 0.4}Z`, 'rgba(240,224,206,.45)'); } y += h; i++; }
    fill(g, `M${x1 - w * 0.2} ${y0 - 20} L ${x1 + 40} ${y0 - 20} L ${x1 + 40} ${y1 + 20} L ${x1 - w * 0.2} ${y1 + 20}Z`, 'rgba(48,36,48,.22)');
  }, '#3A3134');
}

// ─────────────────────────────────────────────────────────────
// ชุดที่ 1 — บนพื้น
// ─────────────────────────────────────────────────────────────
function rocks(c) {
  stone(c, 'M52 350 C 46 300 52 240 74 190 C 96 130 130 90 196 66 C 220 46 250 40 290 40 C 330 42 350 60 366 78 C 396 90 410 110 418 132 C 432 160 440 190 446 240 L 450 356 C 300 362 120 360 60 356 C 54 356 52 354 52 350Z', 40, 356, 'M56 244 C 90 216 120 226 140 214 C 170 200 196 216 216 248 C 240 250 256 236 274 250 C 290 276 310 240 326 214 C 316 190 300 176 292 160 C 320 176 340 190 380 180 L 460 170 L 460 370 L 50 370Z', [158, 140, 27, 44, 0.62]);
  moss(c, 'M200 84 C 205 60 240 46 290 46 C 330 46 345 66 360 82 C 392 84 408 110 410 128 C 410 146 384 140 376 134 C 382 156 360 166 350 156 C 338 150 336 130 312 126 C 304 138 284 142 270 136 C 244 134 240 108 236 98 C 220 96 202 96 200 84Z', 46, 160, 'M214 82 C 230 62 270 56 300 58 C 330 60 340 76 352 90 C 320 86 300 98 280 92 C 256 84 236 90 214 82Z');
  stone(c, 'M300 350 C 290 300 310 250 360 222 C 390 200 410 178 480 172 C 540 172 566 200 578 232 C 600 260 606 300 604 336 C 604 358 596 360 560 362 C 470 366 360 364 320 360 C 306 360 302 358 300 350Z', 172, 362, 'M304 316 C 340 310 360 336 388 330 C 420 330 430 290 470 286 C 510 282 540 276 556 250 L 620 240 L 620 376 L 300 376Z', [380, 250, 36, 20, -0.5]);
  moss(c, 'M386 204 C 400 184 440 174 480 174 C 530 176 562 200 578 232 C 570 242 556 232 540 230 C 536 246 518 244 508 236 C 500 252 474 252 466 234 C 450 234 440 228 436 216 C 420 222 390 222 386 204Z', 174, 250, 'M400 202 C 420 188 460 182 490 184 C 520 188 540 200 552 214 C 520 206 500 214 476 210 C 450 202 430 210 400 202Z');
  splash(c, 104, 360, [[-1.22, 82, 17], [1.2, 84, 16], [-0.55, 70, 17], [0.5, 90, 19]]); splash(c, 572, 364, [[-1.1, 64, 14], [1.14, 62, 14], [-0.42, 48, 13], [0.28, 74, 15]]);
}

function log(c) {
  leaf(c, 116, 214, 20, 190, 26, 2, -8); leaf(c, 140, 160, 48, 92, 32, 1, -14); leaf(c, 172, 120, 138, 26, 30, 1, -6); leaf(c, 206, 112, 280, 38, 27, 1, 8);
  part(c, 'M160 298 C 118 298 102 260 104 210 C 106 160 150 106 230 98 C 300 92 400 108 460 96 C 500 80 540 62 610 46 L 640 50 L 650 290 C 620 300 590 298 560 298Z', lg(c, 0, 60, 0, 300, '#D98F49', '#BD6E32', '#8E4B1E'), (g) => {
    fill(g, 'M100 236 C 200 262 420 262 660 240 L 660 310 L 100 310Z', 'rgba(88,38,10,.38)'); fill(g, 'M150 142 C 200 104 330 110 440 116 C 480 110 520 92 560 84 L 560 104 C 500 120 440 142 360 136 C 280 130 210 130 150 142Z', 'rgba(246,180,104,.6)');
    grain(g, ['M130 190 C 180 180 230 196 280 186', 'M420 160 C 470 156 520 150 552 160', 'M150 252 C 230 244 270 262 340 252', 'M452 244 C 490 236 520 250 552 240', 'M300 170 C 340 160 370 172 400 168']);
    line(g, 'M300 214 C 300 190 350 182 392 190 C 440 200 440 232 392 238 C 350 242 318 236 330 218 C 344 204 384 206 396 216', 'rgba(84,38,10,.5)', 6);
    fill(g, 'M276 146 C 270 128 300 116 354 114 C 346 136 316 130 304 146 C 294 156 278 156 276 146Z', '#FFFFFF');
  }, W_INK);
  moss(c, 'M388 120 C 390 96 430 90 448 72 C 490 58 540 62 568 66 C 576 84 556 94 548 104 C 540 122 526 116 520 118 C 512 150 480 156 470 130 C 440 140 396 148 388 120Z', 60, 152, 'M404 112 C 420 98 444 92 460 78 C 494 68 530 70 554 74 C 540 92 520 92 506 102 C 470 104 440 118 404 112Z');
  part(c, 'M604 48 C 642 34 670 60 672 92 C 696 122 690 200 678 226 C 668 272 640 302 606 298 C 570 284 546 232 550 170 C 552 110 570 62 604 48Z', lg(c, 550, 0, 690, 0, '#9A5424', '#C27437', '#8E4B1E'), null, W_INK); cut(c, 614, 172, 56, 104, 0.1);
  drop(c, 227, 196, 17); drop(c, 482, 190, 14); drop(c, 480, 232, 12);
  tuft(c, 108, 302, 0.92); tuft(c, 676, 300, 0.62);
  part(c, 'M355 302 C 360 290 390 294 400 282 C 404 264 430 256 448 270 C 470 278 460 288 490 290 C 520 292 534 302 520 308 C 480 318 390 318 365 310Z', lg(c, 0, 258, 0, 316, '#C8FCF8', '#4FE0E2'), (g) => { oval(g, 426, 276, 16, 8, -0.2, '#FFFFFF'); oval(g, 492, 300, 20, 4, 0, '#FFFFFF'); }, AQUA_INK, 11);
}

/** ไม้กระดานหัก */
const plank = (c, d, y0, y1, lines, top) => part(c, d, lg(c, 0, y0, 0, y1, '#E19A4E', '#C67734', '#A35A24'), (g) => { if (top) fill(g, top, 'rgba(255,196,118,.5)'); grain(g, lines); }, W_INK);
/** เชือกพันเสาหนึ่งรอบ */
function coil(c, x, y, w, h) {
  part(c, boxPath(x - w / 2, y - h / 2, w, h, h / 2), lg(c, 0, y - h / 2, 0, y + h / 2, '#FFEFC4', '#EACB8C', '#C79A58'), (g) => { for (let i = 0; i < 6; i++) line(g, `M${x - w * 0.42 + i * w * 0.17} ${y - h * 0.5} L ${x - w * 0.5 + i * w * 0.17} ${y + h * 0.5}`, 'rgba(166,112,52,.6)', 5); }, W_INK, 12);
}
function bridge(c) {
  tuft(c, 58, 314, 1.02); tuft(c, 734, 314, 1.05); tuft(c, 566, 312, 0.9, 1);
  plank(c, 'M196 176 L 262 176 L 232 274 L 196 260Z', 170, 280, [], null); plank(c, 'M276 150 L 640 150 L 640 188 L 280 184Z', 150, 230, [], null);
  plank(c, 'M186 112 L 378 26 L 392 36 L 384 56 L 410 66 L 390 82 L 404 96 L 212 198 L 188 182Z', 26, 200, ['M210 132 L 372 58', 'M214 160 L 350 92', 'M300 120 L 390 76'], 'M186 112 L 378 26 L 392 36 L 196 128Z');
  plank(c, 'M490 118 L 545 104 L 632 128 L 632 186 L 566 248 L 452 222 L 440 196Z', 104, 250, ['M500 142 L 610 166', 'M476 182 L 578 206', 'M540 122 L 600 138'], 'M490 118 L 545 104 L 632 128 L 628 142 L 494 132Z');
  plank(c, 'M424 78 L 440 86 L 452 78 L 468 88 L 494 80 L 506 98 L 426 232 L 402 262 L 390 222 L 364 236 L 350 214 L 320 222 L 306 212Z', 78, 262, ['M446 100 L 352 206', 'M478 104 L 396 214', 'M430 104 L 384 160'], 'M424 78 L 440 86 L 330 214 L 306 212Z');
  part(c, 'M186 196 C 200 184 212 192 218 206 L 254 276 C 258 294 236 302 220 292 L 186 246Z', lg(c, 186, 0, 256, 0, '#E9BE76', '#C48B45'), (g) => grain(g, ['M200 210 L 236 280'], 'rgba(130,78,26,.5)', 5), W_INK);
  for (const [x, w] of [[130, 104], [684, 100]]) {
    part(c, `M${x - w / 2} 62 L ${x - w / 2 + 2} 286 L ${x + w / 2 + 2} 286 L ${x + w / 2} 62Z`, lg(c, x - w / 2, 0, x + w / 2, 0, '#D88E48', '#B96A30', '#87461C'), (g) => { grain(g, [`M${x - 20} 90 C ${x - 26} 150 ${x - 14} 200 ${x - 22} 280`, `M${x + 16} 96 L ${x + 14} 280`]); fill(g, `M${x - w / 2} 196 L ${x + w / 2 + 6} 196 L ${x + w / 2 + 6} 220 L ${x - w / 2} 216Z`, 'rgba(70,30,8,.35)'); }, W_INK);
    cut(c, x, 66, w / 2, 22, -0.06); coil(c, x, 144, w + 26, 32); coil(c, x, 180, w + 26, 32);
  }
  pebble(c, 148, 306, 62, 30); pebble(c, 656, 306, 62, 30);
}

const twig = (c, d, w) => tube(c, d, w, BARK);
function branches(c) {
  leaf(c, 176, 262, 108, 154, 26, 1, -8); leaf(c, 196, 258, 238, 154, 26, 1, 6); leaf(c, 152, 268, 42, 224, 25, 1, -10); leaf(c, 510, 240, 520, 150, 23, 1); leaf(c, 492, 238, 424, 180, 18, 1, -6); leaf(c, 530, 244, 590, 204, 20, 1, 6);
  twig(c, 'M338 82 C 318 74 304 72 294 64', 26); twig(c, 'M346 190 C 380 160 410 130 440 112', 42); twig(c, 'M286 222 C 322 192 346 150 340 110 C 338 90 332 70 331 50', 42);
  twig(c, 'M604 336 L 640 296', 28); twig(c, 'M372 208 C 430 216 470 250 500 288 C 540 312 600 334 628 366', 48);
  fill(c, 'M130 380 C 170 240 420 190 540 380Z', '#3F230F');
  twig(c, 'M100 290 C 150 286 170 290 190 280', 38); twig(c, 'M262 270 C 268 310 262 350 264 384', 36); twig(c, 'M216 348 C 300 362 360 386 436 378', 42); cut(c, 434, 374, 20, 20);
  twig(c, 'M42 376 C 120 352 150 300 190 260 C 230 215 290 208 340 224 C 372 238 392 256 432 286 C 452 312 472 330 504 350', 50); cut(c, 44, 374, 18, 22, 0.2);
  twig(c, 'M236 374 C 300 332 360 310 430 290 C 480 272 540 278 574 266', 48); cut(c, 576, 266, 15, 23, 0.1);
  pebble(c, 154, 402, 64, 33); pebble(c, 540, 400, 66, 34);
}

// ─────────────────────────────────────────────────────────────
// ชุดที่ 2 — ของด้านบน (หมอบลอด)
// ─────────────────────────────────────────────────────────────
function rope(c, d, w = 24) { tube(c, d, w, ROPE); line(c, d, 'rgba(166,112,52,.55)', w * 0.8); c.save(); c.setLineDash([9, 10]); c.lineCap = 'butt'; c.strokeStyle = ROPE[1]; c.lineWidth = w * 0.8; c.stroke(new Path2D(d)); c.restore(); }
/** ปลายเชือกหลุดลุ่ย */
const fray = (c, x, y, k = 1) => part(c, `M${x - 11 * k} ${y - 6} L ${x + 11 * k} ${y - 6} L ${x + 20 * k} ${y + 34 * k} L ${x + 8 * k} ${y + 22 * k} L ${x + 1 * k} ${y + 40 * k} L ${x - 6 * k} ${y + 22 * k} L ${x - 18 * k} ${y + 34 * k}Z`, lg(c, 0, y - 6, 0, y + 40 * k, '#F6DFA8', '#D9A85E'), null, W_INK, 11);
function beamPiece(c) {
  const F = 504;   // เส้นพื้นบนภาพแบบ
  leaf(c, 76, 118, 34, 100, 18, 1, -6); leaf(c, 84, 116, 56, 66, 20, 1, -4); leaf(c, 176, 116, 240, 88, 20, 1, 6);
  wall(c, `M24 120 L 140 120 L 140 ${F + 4} L 20 ${F + 4} C 28 400 18 300 24 120Z`, 24, 140, 120, F, 2);
  // ไม้เนื้อในที่หัก → คาน → เสา
  part(c, 'M650 168 L 736 152 L 728 178 L 754 186 L 734 206 L 754 216 L 738 252 L 660 242Z', lg(c, 0, 150, 0, 250, '#FFD27E', '#F3AE50'), (g) => grain(g, ['M670 190 L 730 182', 'M670 218 L 736 224'], 'rgba(190,110,40,.6)', 6), W_INK);
  leaf(c, 470, 160, 432, 96, 20, 0, -4); leaf(c, 486, 160, 552, 104, 20, 0, 4); leaf(c, 478, 160, 490, 72, 22, 0);
  part(c, 'M200 166 C 300 152 450 160 600 148 L 640 144 L 662 158 L 646 174 L 668 188 L 640 206 L 674 230 L 650 240 L 688 262 L 676 278 C 600 264 400 268 330 272 L 200 264Z', lg(c, 0, 146, 0, 276, '#EDA556', '#CC7C36', '#9C5522'), (g) => { fill(g, 'M200 170 C 320 158 480 166 640 150 L 646 170 C 480 184 320 178 200 190Z', 'rgba(255,206,130,.5)'); grain(g, ['M214 204 C 340 196 480 210 640 196', 'M230 238 C 340 232 460 246 620 236', 'M420 180 L 540 178', 'M300 222 L 420 224']); }, W_INK);
  part(c, 'M326 262 L 196 394 L 194 326 L 262 256Z', lg(c, 190, 0, 330, 0, '#D98B42', '#B4662C'), (g) => grain(g, ['M300 268 L 206 362']), W_INK);
  part(c, `M138 240 L 212 240 L 214 ${F} L 142 ${F}Z`, lg(c, 138, 0, 214, 0, '#E1954A', '#C47434', '#8E4C1E'), (g) => grain(g, [`M162 262 C 158 340 168 420 162 ${F}`, `M190 262 L 190 ${F}`]), W_INK);
  part(c, boxPath(134, 158, 72, 96, 8), lg(c, 0, 158, 0, 254, '#EBA254', '#C97834'), (g) => { fill(g, 'M134 158 L 206 158 L 206 172 L 134 172Z', 'rgba(255,214,146,.6)'); grain(g, ['M146 236 L 196 236']); }, W_INK);
  part(c, ovalPath(171, 202, 14, 14), '#C9C0BC', (g) => oval(g, 167, 197, 6, 5, 0, '#FFFFFF'), W_INK, 8);
  rope(c, 'M396 160 C 392 214 356 236 342 278'); rope(c, 'M318 166 C 344 200 352 244 376 280'); rope(c, 'M572 148 C 588 200 566 236 562 276'); rope(c, 'M516 152 C 544 196 556 232 594 276');
  rope(c, 'M586 280 L 587 304', 20); fray(c, 587, 306); rope(c, 'M690 256 L 692 280', 20); fray(c, 692, 284, 0.9);
  leaf(c, 124, 112, 116, 36, 22, 0, -4); leaf(c, 136, 112, 208, 40, 23, 0, 6);
  moss(c, 'M24 132 C 24 108 60 106 120 108 C 180 106 234 104 238 126 C 240 150 214 148 208 142 C 200 158 176 158 168 148 C 150 152 146 146 140 142 C 126 168 108 186 98 176 C 88 168 92 152 82 146 C 60 156 24 154 24 132Z', 104, 180, 'M38 124 C 60 114 100 116 140 116 C 180 114 214 114 226 124 C 190 130 160 126 130 130 C 96 136 60 132 38 124Z');
  for (const [x, y, w, t] of [[26, F - 62, 24, 1], [150, F - 100, 26, 0], [58, F - 116, 25, 0], [176, F - 40, 24, 0]]) leaf(c, 88, F + 4, x, y, w, t, x < 88 ? -6 : 6);
}

function vineCliff(c) {
  const F = 675;
  // เถาชั้นหลังกับใบเข้ม
  leaf(c, 392, 116, 330, 208, 30, 2); leaf(c, 398, 116, 450, 240, 36, 2, -8); leaf(c, 560, 190, 578, 288, 22, 2);
  tube(c, 'M206 320 C 226 396 290 412 330 392 C 372 370 386 300 394 200', 26, CREEP);
  wall(c, `M18 130 L 292 130 C 286 180 256 204 214 208 C 176 212 158 236 148 276 C 138 340 150 430 142 510 C 138 590 152 640 172 ${F + 4} L 6 ${F + 4} C 8 500 14 300 18 130Z`, 6, 172, 130, F, 5);
  tube(c, 'M170 200 C 190 252 250 270 284 230 C 300 204 292 166 292 134', 26, CREEP); tube(c, 'M150 196 C 170 284 240 342 320 332 C 384 322 398 250 392 150', 28, CREEP);
  tube(c, 'M396 160 C 408 256 440 292 480 286 C 510 280 516 246 520 214', 26, CREEP); tube(c, 'M122 200 C 128 300 118 360 126 420 C 132 448 146 452 152 460', 24, CREEP); tube(c, 'M548 220 C 552 300 552 340 548 380 C 544 398 538 402 532 410', 22, CREEP);
  leaf(c, 150, 106, 46, 76, 22, 1, -8); leaf(c, 176, 106, 124, 28, 27, 0, -6); leaf(c, 210, 106, 268, 88, 18, 1, 4); leaf(c, 186, 106, 254, 44, 26, 0, 8);
  moss(c, 'M20 122 C 22 98 60 100 140 102 C 220 100 302 100 306 124 C 308 148 286 144 280 136 C 266 148 250 148 240 140 C 224 152 200 152 190 144 C 176 162 164 188 154 180 C 140 172 138 152 124 146 C 110 156 90 152 84 140 C 60 148 20 146 20 122Z', 98, 184, 'M36 118 C 70 108 140 112 200 110 C 250 108 284 110 294 122 C 250 128 210 122 170 128 C 120 132 70 128 36 118Z');
  // ใบตองใหญ่: ครึ่งหลังเข้ม ครึ่งหน้าสว่าง ขอบฉีก
  part(c, 'M480 100 C 520 66 590 66 612 92 C 652 88 676 128 676 164 L 622 146 L 664 192 C 684 206 684 240 678 262 L 600 200Z', lg(c, 480, 70, 680, 250, '#5DB83C', '#3E9A38', '#2C7E34'), (g) => { for (const d of ['M560 110 L 604 92', 'M590 130 L 650 120', 'M620 170 L 672 214']) line(g, d, 'rgba(18,84,38,.45)', 7); });
  part(c, 'M406 130 C 424 92 470 88 520 100 C 600 118 660 190 680 250 C 674 276 664 288 654 292 L 604 240 L 600 262 L 556 214 L 548 240 L 508 192 L 500 218 L 462 168 L 456 190 C 430 172 408 152 406 130Z', lg(c, 420, 90, 640, 280, '#D3EE3A', '#A6D92C', '#6FBE30'), (g) => { line(g, 'M414 122 C 500 104 610 160 672 262', 'rgba(246,255,150,.9)', 9); for (const d of ['M470 112 C 468 140 474 156 484 176', 'M520 124 C 520 160 526 178 534 204', 'M566 150 C 570 180 574 200 584 230', 'M612 184 C 616 214 622 228 634 252']) line(g, d, 'rgba(60,140,30,.5)', 7); });
  for (const [x, y, r] of [[104, 276, 0.5], [146, 324, -0.45], [118, 384, 0.5], [374, 344, -0.2], [446, 286, 0.35], [534, 304, 0.4], [566, 344, -0.45]]) heart(c, x, y, 62, 27, r);
}

function branchPiece(c) {
  const F = 564;
  leaf(c, 640, 122, 524, 158, 22, 2, 4); leaf(c, 660, 130, 668, 220, 26, 2, 6); leaf(c, 668, 128, 764, 226, 28, 2, -6);
  part(c, `M14 250 C 14 200 50 170 110 164 C 160 168 190 178 214 174 C 260 160 330 142 384 160 C 420 178 450 186 486 174 C 520 160 530 150 560 144 L 582 160 C 556 176 526 190 506 202 C 540 202 570 204 590 180 C 610 166 640 158 664 148 L 682 164 C 660 182 640 180 622 202 C 602 232 580 234 540 238 C 480 246 440 240 400 226 C 340 206 292 214 252 244 C 224 260 196 246 168 252 C 130 266 122 330 118 400 C 114 470 132 520 170 ${F + 4} L -14 ${F + 4} C 14 500 16 400 14 250Z`, lg(c, 0, 144, 0, F, '#CE8644', '#AF6833', '#83461F', '#74401E'), (g) => {
    line(g, 'M120 184 C 200 200 280 164 340 164 C 400 170 440 200 500 188', 'rgba(244,186,118,.75)', 13); grain(g, ['M130 214 C 200 226 260 196 330 190 C 400 196 440 220 560 216', 'M44 260 C 34 340 48 420 26 540', 'M86 280 C 76 360 84 440 96 540', 'M300 180 C 340 176 360 184 390 196'], 'rgba(74,34,10,.5)', 7); fill(g, `M92 270 C 84 380 90 480 130 ${F + 10} L 190 ${F + 10} L 130 260Z`, 'rgba(64,28,8,.3)');
  }, W_INK);
  moss(c, 'M16 196 C 10 170 40 160 66 140 C 90 128 140 128 170 128 C 200 126 206 146 236 152 C 246 168 226 172 210 170 C 200 182 180 176 168 172 C 158 186 140 180 130 186 C 110 190 104 240 88 238 C 70 232 74 210 60 208 C 40 222 18 222 16 196Z', 126, 240, 'M32 186 C 46 170 70 160 84 146 C 120 138 170 136 190 148 C 170 158 150 152 134 164 C 100 160 70 186 32 186Z');
  for (const [x, y] of [[462, 236], [542, 232]]) { tube(c, `M${x} ${y} L ${x + 4} ${y + 44}`, 13, CREEP); heart(c, x + 4, y + 52, 90, 36, x > 500 ? -0.16 : 0.04); }
  leaf(c, 636, 120, 500, 122, 28, 0, -8); leaf(c, 662, 122, 786, 148, 25, 0, 4); leaf(c, 652, 116, 756, 62, 30, 0, 6); leaf(c, 644, 116, 592, 40, 34, 0, -6); leaf(c, 640, 122, 578, 166, 26, 0, 6); leaf(c, 650, 122, 712, 170, 28, 0, -6);
  tuft(c, 20, F + 2, 0.8); tuft(c, 150, F + 2, 0.7);
}

// ─────────────────────────────────────────────────────────────
// ชุดที่ 2 — แท่นข้ามน้ำ: วาดตามความกว้างจริง W · L = ระยะจากผิวแท่นลงไปถึงระดับพื้น (หน่วยภาพแบบ)
// ─────────────────────────────────────────────────────────────
function raft(c, W) {
  const plankRow = (x0, x1, y0, y1, n, seed) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; part(c, boxPath(a, y0, w, y1 - y0, 22), lg(c, 0, y0, 0, y1, '#F5B15C', '#DE8A3A', '#B8662A'), (g) => { fill(g, boxPath(a + 16, y0 + 9, w - 34, 9, 4), 'rgba(255,222,150,.75)'); for (let k = 0; k < w / 120; k++) { const x = a + 24 + hash(k * 3.7 + i + seed) * (w - 110); line(g, `M${x} ${y0 + 26 + (k % 2) * 8} q 34 -7 72 2`, 'rgba(126,62,18,.5)', 5); } }, W_INK); } };
  const many = Math.max(1, Math.round(W / 420));
  plankRow(66, W - 66, 46, 104, Math.max(2, many * 2 - (many > 1 ? 1 : 0)), 1); plankRow(40, W - 40, 98, 154, many, 5);
  const n = Math.max(3, Math.round((W - 40) / 138)), w = (W - 32) / n;
  for (let i = 0; i < n; i++) { const x = 16 + i * w, cx = x + w / 2; part(c, `M${x + 4} 214 C ${x} 168 ${x + 16} 148 ${x + 42} 148 L ${x + w - 42} 148 C ${x + w - 16} 148 ${x + w} 168 ${x + w - 4} 214 C ${x + w - 8} 262 ${x + 8} 262 ${x + 4} 214Z`, lg(c, 0, 148, 0, 250, '#F0A650', '#D07C34', '#9C5522'), (g) => { fill(g, boxPath(x + 26, 156, w - 56, 9, 4), 'rgba(255,222,150,.7)'); }, W_INK); cut(c, cx, 212, w / 2 - 14, 34); }
  const bands = Math.max(2, Math.round(W / 420)); for (let i = 0; i < bands; i++) { const t = bands === 1 ? 0.5 : i / (bands - 1), x = 168 + t * (W - 336), k = t < 0.5 ? 1 : t > 0.5 ? -1 : 0; for (const o of [-17, 17]) rope(c, `M${x + o + k * 26} 42 C ${x + o + k * 10} 110 ${x + o - k * 12} 170 ${x + o - k * 14} 234`, 27); }
}
function stoneStep(c, W, L) {
  const B = Math.max(236, L + 50);   // หินยาวลงไปถึงผิวน้ำเสมอ แท่นสูงแค่ไหนก็ไม่ลอย
  part(c, `M26 90 L ${W - 26} 90 C ${W - 20} 150 ${W - 44} ${B * 0.7} ${W - 34} ${B} L 34 ${B} C 44 ${B * 0.7} 20 150 26 90Z`, '#7F7375', (g) => {
    const cols = Math.max(2, Math.round(W / 250)), cw = W / cols; for (let y = 78, j = 0; y < B; y += 128, j++) for (let i = -1; i <= cols; i++) { const r = hash(i * 5.3 + j * 7.1 + 2), q = hash(i * 8.9 + j * 3.7), x = i * cw + (j % 2) * cw * 0.5 + (r - 0.5) * 60, w = cw * (0.86 + q * 0.3), h = 150; y += (q - 0.5) * 34; fill(g, `M${x + w * 0.12} ${y + 10} L ${x + w * 0.6} ${y} L ${x + w * 0.94} ${y + h * 0.26} L ${x + w} ${y + h * 0.7} L ${x + w * 0.66} ${y + h} L ${x + w * 0.16} ${y + h * 0.92} L ${x} ${y + h * 0.5}Z`, ['#A09292', '#B3A39A', '#978A8C'][(i + j + 6) % 3]); fill(g, `M${x + w * 0.12} ${y + 10} L ${x + w * 0.6} ${y} L ${x + w * 0.72} ${y + h * 0.36} L ${x + w * 0.42} ${y + h * 0.56} L ${x + w * 0.1} ${y + h * 0.42}Z`, '#CDBBAA'); fill(g, `M${x + w * 0.72} ${y + h * 0.36} L ${x + w * 0.94} ${y + h * 0.26} L ${x + w} ${y + h * 0.7} L ${x + w * 0.66} ${y + h}Z`, 'rgba(78,64,74,.35)'); y -= (q - 0.5) * 34; }
  }, '#33292C');
  const f = Math.max(2, Math.round(W / 420)); for (let i = 0; i < f; i++) { const x = 130 + i / (f - 1) * (W - 260), y = B - 4; c.save(); if (i % 2) { c.translate(2 * x, 0); c.scale(-1, 1); } stone(c, `M${x - 76} ${y} C ${x - 78} ${y - 50} ${x - 40} ${y - 84} ${x} ${y - 84} C ${x + 50} ${y - 84} ${x + 80} ${y - 40} ${x + 76} ${y}Z`, y - 84, y, `M${x + 6} ${y - 70} L ${x + 90} ${y - 60} L ${x + 90} ${y + 4} L ${x - 20} ${y + 4}Z`, [x - 26, y - 56, 16, 9, -0.4]); moss(c, `M${x - 66} ${y - 44} C ${x - 50} ${y - 86} ${x - 10} ${y - 92} ${x + 24} ${y - 84} C ${x + 30} ${y - 64} ${x + 4} ${y - 70} ${x - 6} ${y - 58} C ${x - 20} ${y - 40} ${x - 34} ${y - 54} ${x - 44} ${y - 40} C ${x - 56} ${y - 32} ${x - 68} ${y - 34} ${x - 66} ${y - 44}Z`, y - 92, y - 36, null, '#46580A'); c.restore(); }
  for (const [x, k] of [[40, 1], [W - 40, -1]]) { leaf(c, x, B, x - k * 74, B - 58, 19, 0); leaf(c, x, B, x + k * 40, B - 70, 17, 0); leaf(c, x, B, x - k * 26, B - 96, 21, 0); }
  // พรมมอสคลุมบน ชายหยดตามความกว้าง
  const n = Math.max(4, Math.round((W - 60) / 112)), w = (W - 40) / n; let d = `M20 104 C 6 70 34 44 80 40 C ${W * 0.3} 32 ${W * 0.7} 32 ${W - 80} 40 C ${W - 34} 44 ${W - 6} 70 ${W - 20} 104`;
  for (let i = n - 1; i >= 0; i--) { const x = 20 + i * w, h = i === 0 || i === n - 1 ? 74 : 18 + hash(i * 4.7 + 3) * 84, m = i ? 104 + 12 * hash(i * 2.9) : 104; d += ` C ${(x + w * 0.96).toFixed(1)} ${(104 + h).toFixed(1)} ${(x + w * 0.16).toFixed(1)} ${(110 + h).toFixed(1)} ${x.toFixed(1)} ${m.toFixed(1)}`; }
  part(c, d + 'Z', lg(c, 0, 36, 0, 178, '#CDE51C', '#A9D014', '#74A610'), (g) => { fill(g, `M30 88 C 26 62 60 52 100 50 C ${W * 0.35} 42 ${W * 0.65} 42 ${W - 100} 50 C ${W - 60} 52 ${W - 26} 62 ${W - 30} 88 C ${W * 0.7} 100 ${W * 0.3} 100 30 88Z`, 'rgba(234,248,60,.75)'); for (let i = 0; i < W / 150; i++) oval(g, 90 + hash(i * 3.3) * (W - 180), 62 + hash(i * 6.1) * 22, 20, 6, 0, 'rgba(250,255,170,.9)'); }, '#46580A', 13);
}
function lily(c, W) {
  const cx = W / 2, cy = 118, rx = W / 2 - 14, ry = 78, D = 42, at = (a, k = 1, o = 0) => `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k + o).toFixed(1)}`, n0 = 0.98, n1 = 1.3;   // รอยบากหน้าขวา
  const arc = (a, b, k = 1, o = 0, m = 40) => Array.from({ length: m + 1 }, (_, i) => at(a + (b - a) * i / m, k, o)).join(' L ');
  part(c, `M${arc(0, n0, 1, 0)} L ${arc(n0, 0, 1, D)}Z`, lg(c, 0, cy, 0, cy + ry + D, '#3C9A34', '#23722E'), null, '#17421C'); part(c, `M${arc(n1, Math.PI, 1, 0)} L ${arc(Math.PI, n1, 1, D)}Z`, lg(c, 0, cy, 0, cy + ry + D, '#2F8C34', '#1F6B2C'), (g) => { for (let i = 0; i < W / 130; i++) { const a = n1 + (Math.PI - n1) * (i + 0.6) / (W / 130); line(g, `M${at(a)} L ${at(a, 1, D)}`, 'rgba(16,70,30,.5)', 6); } }, '#17421C');
  part(c, `M${cx + rx * 0.08} ${cy + 26} L ${at(n0)} L ${at(n0, 1, D)}Z`, '#1F6B2C', null, '#17421C');
  part(c, `M${cx + rx * 0.08} ${cy + 26} L ${arc(n0, n1 - TAU, 1, 0, 90)}Z`, lg(c, 0, cy - ry, 0, cy + ry, '#5DB536', '#82CC36', '#A4DC3A'), (g) => {
    fill(g, `M0 ${cy + 2} Q ${cx} ${cy - 22} ${W} ${cy + 2} L ${W} ${cy + ry + 9} L 0 ${cy + ry + 9}Z`, 'rgba(188,232,62,.5)');
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + 0.24; if (a > 0.85 && a < 1.45) continue; const up = Math.sin(a) < 0; line(g, `M${cx} ${cy - 4} Q ${cx + Math.cos(a) * rx * 0.5} ${cy + Math.sin(a) * ry * 0.4} ${at(a, 0.88)}`, up ? 'rgba(190,232,80,.75)' : 'rgba(76,156,44,.6)', up ? 8 : 7); }
    line(g, `M${arc(n0, n1 - TAU, 0.965, 0, 90)}`, '#DDF548', 13); for (const [u, v, s] of [[-0.62, -0.4, 1], [-0.7, -0.24, 0.5], [0.66, -0.34, 0.8], [-0.64, 0.38, 0.9], [0.4, 0.5, 0.5]]) oval(g, cx + u * rx, cy + v * ry, 25 * s, 10 * s, -0.1, '#F1FBB2');
  }, '#17421C');
}

// ── น้ำรอบแท่น: ผืนขาวกับริ้วฟ้ากระเพื่อมช้า ๆ (วาดสด) ──
const AQUA = '#2CCAD2';
export function ripples(ctx, x, y, w, t = performance.now() / 1000) {
  const n = Math.max(2, Math.round(w / 46)), s = w / n; ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  for (const [dy, h, col, ph] of [[0, 5.4, AQUA, 0], [-1.2, 2.6, '#FFFFFF', 0]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 7, y + dy + 1); for (let i = 0; i < n; i++) { const a = x + i * s, b = 2.2 * Math.sin(t * 1.7 + i * 1.6 + ph); ctx.quadraticCurveTo(a + s / 2, y + dy + 5 + b, a + s, y + dy + (i === n - 1 ? 1 : -1.6)); } ctx.lineTo(x + w + 7, y + dy + 1); for (let i = n - 1; i >= 0; i--) { const a = x + i * s, b = 2.2 * Math.sin(t * 1.7 + i * 1.6 + ph); ctx.quadraticCurveTo(a + s / 2, y + dy + 5 + h + b, a, y + dy + (i ? h * 0.45 : 1)); } ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = 'rgba(214,252,250,.9)'; ctx.lineWidth = 1.5; for (let i = 0; i < n; i++) { const a = x + (i + 0.5) * s + 5 * Math.sin(t * 0.9 + i * 2.1), L = 7 + 5 * hash(i * 2.7); ctx.beginPath(); ctx.moveTo(a - L, y + 11.5 + (i % 2) * 3.6); ctx.quadraticCurveTo(a, y + 13.4 + (i % 2) * 3.6, a + L, y + 11.5 + (i % 2) * 3.6); ctx.stroke(); }
  ctx.restore();
}

/** ภาพ → กล่องชน: ช่องเดียวกับ JUNGLE_TOON (s ย่อ · cx แกนกลางกล่อง · by ขอบล่างกล่อง · k ความหนาเส้น · box ขนาดภาพแบบ) */
export const RIVER_TOON = Object.fromEntries(Object.entries({
  rRocks: { paint: rocks, s: 0.128, cx: 328, by: 362, k: 0.8, box: [660, 380] }, rLog: { paint: log, s: 0.14, cx: 388, by: 300, k: 0.74, box: [740, 330] },
  rBridge: { paint: bridge, s: 0.116, cx: 404, by: 312, k: 0.86, box: [800, 330] }, rBranches: { paint: branches, s: 0.126, cx: 344, by: 408, k: 0.8, box: [680, 430] },
  rBeam: { paint: beamPiece, s: 0.25, cx: 446, by: 340, k: 0.44, box: [770, 520] }, rVines: { paint: vineCliff, s: 0.2, cx: 366, by: 470, k: 0.55, box: [700, 690] }, rBranch: { paint: branchPiece, s: 0.22, cx: 412, by: 378, k: 0.5, box: [800, 580] },
}).map(([id, T]) => [id, { ...T, paint: (c) => inked(T.k, () => T.paint(c)) }]));
/** แท่น: s ขนาดย่อ · y เส้นที่เท้าเหยียบบนภาพแบบ · h ความสูงภาพ (L = ระยะลงถึงพื้น) */
export const RIVER_STEPS = Object.fromEntries(Object.entries({
  riverRaft: { paint: raft, s: 0.215, y: 70, h: () => 280, foot: 252 }, riverStone: { paint: stoneStep, s: 0.17, y: 52, h: (L) => Math.max(236, L + 50) + 20, foot: 'water' }, riverLily: { paint: lily, s: 0.29, y: 104, h: () => 250, foot: 238 },
}).map(([id, S]) => [id, { ...S, paint: (c, W, L) => inked(0.44, () => S.paint(c, W, L)) }]));

// ─────────────────────────────────────────────────────────────
// สายน้ำพุ่ง — ฐานหินอยู่นิ่ง สายน้ำยืดหดตาม k (0 = หยุด 1 = พุ่งสุด) · bubble = ฟองผุดเตือนก่อนพุ่ง
// ─────────────────────────────────────────────────────────────
const sprite = spriteStore(4), GS = 0.15;
const baseRocks = () => sprite('geyserRocks', 82, 24, (c) => { c.translate(41, 21.4); c.scale(GS, GS); inked(0.68, () => {
  const back = (x) => { stone(c, `M${x - 82} 0 C ${x - 84} -50 ${x - 40} -86 ${x + 4} -86 C ${x + 50} -86 ${x + 84} -46 ${x + 82} 0Z`, -86, 0, `M${x - 20} -20 L ${x + 90} -60 L ${x + 90} 8 L ${x - 60} 8Z`, null); moss(c, `M${x - 56} -52 C ${x - 34} -84 ${x + 20} -90 ${x + 52} -62 C ${x + 56} -42 ${x + 34} -44 ${x + 26} -48 C ${x + 18} -30 ${x + 2} -36 ${x - 4} -44 C ${x - 16} -28 ${x - 34} -34 ${x - 36} -46 C ${x - 46} -40 ${x - 58} -44 ${x - 56} -52Z`, -88, -30, null); };
  back(-150); back(148); stone(c, 'M-92 2 C -94 -44 -44 -72 4 -72 C 56 -72 94 -40 92 2Z', -72, 2, 'M-60 -10 C -20 -8 20 -40 60 -60 L 100 -60 L 100 10 L -60 10Z', [-26, -50, 24, 10, -0.3]);
}); });
const CROWN = 'M-60 30 C -96 48 -124 20 -114 -12 C -118 -46 -76 -66 -50 -48 C -42 -92 6 -108 34 -90 C 58 -78 66 -56 62 -34 C 96 -44 124 -14 114 16 C 106 48 74 48 58 32 C 40 22 -34 22 -60 30Z';
const crown = () => sprite('geyserCrown', 46, 34, (c) => { c.translate(23, 19); c.scale(0.17, 0.17); inked(0.62, () => part(c, CROWN, lg(c, 0, -100, 0, 46, '#E6FFFD', '#6FEDEA', '#28CFD8'), (g) => { fill(g, 'M-40 34 C -36 -30 -10 -76 34 -84 C 10 -50 4 -20 2 34Z', 'rgba(255,255,255,.85)'); fill(g, 'M20 34 C 20 0 36 -16 60 -18 C 50 0 46 16 46 34Z', 'rgba(255,255,255,.8)'); oval(g, -86, -22, 13, 19, 0.4, '#FFFFFF'); oval(g, 92, 2, 12, 9, 0.6, '#FFFFFF'); }, AQUA_INK)); });
const foamy = () => sprite('geyserFoam', 50, 22, (c) => { c.translate(25, 20); c.scale(GS * 1.1, GS * 1.1); inked(0.62, () => part(c, 'M-132 0 C -150 -44 -104 -62 -84 -50 C -100 -92 -56 -110 -38 -76 C -28 -96 24 -98 34 -70 C 40 -112 92 -104 88 -62 C 116 -70 152 -36 128 0Z', lg(c, 0, -100, 0, 0, '#FFFFFF', '#C6F8F6', '#8FEBEA'), (g) => { for (const [x, y] of [[-78, -22], [-20, -34], [40, -26], [92, -22]]) oval(g, x, y, 22, 12, 0, '#FFFFFF'); }, AQUA_INK)); });
const bead = () => sprite('geyserDrop', 12, 14, (c) => { c.translate(6, 8.4); c.scale(0.2, 0.2); inked(0.7, () => drop(c, 0, 0, 20)); });
/** (x, y) = กลางฐานที่พื้น · high = ความสูงสายน้ำตอนพุ่งสุด */
export function drawGeyser(ctx, x, y, k, bubble, tick, high = HAZARD.geyser.col) {
  const put = (im, px, py, s = 1) => ctx.drawImage(im, px - im.lw * s / 2, py - im.lh * s, im.lw * s, im.lh * s); ctx.save();
  if (k > 0.02) {
    const top = y - 14 - (high - 14) * k + 1.6 * Math.sin(tick * 0.4), w0 = 6.6 + 0.5 * Math.sin(tick * 0.5), w1 = 7 + 6 * k, cy = top + 17;
    const stem = () => { ctx.beginPath(); ctx.moveTo(x - w0, y - 8); ctx.bezierCurveTo(x - w0, y - 8 - (y - 8 - cy) * 0.5, x - w0 - 1, cy + 14 * k, x - w1, cy); ctx.lineTo(x + w1, cy); ctx.bezierCurveTo(x + w0 + 1, cy + 14 * k, x + w0, y - 8 - (y - 8 - cy) * 0.5, x + w0, y - 8); ctx.closePath(); };
    stem(); const g = ctx.createLinearGradient(x - w1, 0, x + w1, 0); g.addColorStop(0, '#22C3D0'); g.addColorStop(0.4, '#4BE2E4'); g.addColorStop(1, '#19AFC2'); ctx.fillStyle = g; ctx.fill();
    ctx.save(); stem(); ctx.clip(); ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const px = x - 6 + i * 2.5, off = ((tick * 3.4 + i * 23) % 60); ctx.strokeStyle = i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(10,140,166,.5)'; ctx.lineWidth = i % 3 ? 1.8 : 1.4; for (let q = y + 30 - off; q > cy - 20; q -= 60) { ctx.beginPath(); ctx.moveTo(px, q); ctx.lineTo(px, q - 24); ctx.stroke(); } } ctx.restore();
    ctx.strokeStyle = AQUA_INK; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; stem(); ctx.stroke(); put(crown(), x, top + 26 * (0.6 + 0.4 * k), 0.6 + 0.5 * k);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x - w1 + 0.9, cy - 8, w1 * 2 - 1.8, 14, [6, 6, 0, 0]); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(x - w1, cy - 8, w1 * 2, 14);   // กลบรอยต่อใต้ยอด
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(x - w1 * 0.4, cy + 2, 2.4, 9, 0.12, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + w1 * 0.36, cy + 4, 1.6, 7, -0.1, 0, TAU); ctx.fill(); ctx.restore();
    for (let i = 0; i < 6; i++) { const p = ((tick * 0.022 + i / 6) % 1), d = i % 2 ? 1 : -1, z = Math.min(1, k * 1.4) * Math.min(1, 1.7 * Math.sin(Math.PI * p)); if (z < 0.12) continue; ctx.save();   // เล็กลงแทนการจาง (ชั้นเส้นขอบจะได้ไม่เห็นเป็นจุดดำ)
      ctx.translate(x + d * (15 + 13 * p + (i % 3) * 3), top + 24 - Math.sin(Math.PI * p) * 12 + p * p * 46); ctx.rotate(d * (0.4 + p * 1.6)); put(bead(), 0, 6 * z, (0.62 + (i % 3) * 0.16) * z); ctx.restore(); }
  }
  const f = Math.max(k, bubble); if (f > 0.02) put(foamy(), x, y - 7 + 1.2 * Math.sin(tick * 0.5), 0.42 + 0.58 * f);
  if (bubble > 0.02) for (let i = 0; i < 5; i++) { const p = ((tick * 0.03 + i / 5) % 1), z = Math.min(1, bubble * 1.4) * Math.min(1, 1.6 * Math.sin(Math.PI * p)); if (z < 0.2) continue; ctx.fillStyle = '#D9FBFB'; ctx.strokeStyle = AQUA_INK; ctx.lineWidth = 1.1 * z; ctx.beginPath(); ctx.arc(x - 14 + i * 7, y - 14 - 15 * p, (2.4 + (i % 3) * 0.7) * z, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.globalAlpha = 1; put(baseRocks(), x, y + 2.6); ctx.restore();
}

// ─────────────────────────────────────────────────────────────
// แอ่งน้ำลึก = หลุมของด่านนี้: ก้นมน มีดินรองรับ น้ำเทอร์ควอยซ์ ฟองขาวสองข้าง หญ้าห้อยปากแอ่ง
// ─────────────────────────────────────────────────────────────
const LIP = 'M-86 30 C -100 10 -84 -22 -56 -20 C -46 -40 -10 -38 0 -26 C 20 -42 60 -40 74 -20 C 98 -22 110 4 98 18 C 108 34 88 46 74 38 C 66 58 40 56 32 42 C 16 60 -8 56 -14 42 C -30 58 -52 52 -54 38 C -70 46 -84 42 -86 30Z';
const lip = () => sprite('poolLip', 34, 20, (c) => { c.translate(16, 9); c.scale(0.15, 0.15); inked(0.68, () => part(c, LIP, lg(c, 0, -40, 0, 56, '#D6F02C', '#A6D81E', '#6FB61C'), (g) => { fill(g, 'M-74 8 C -60 -12 -30 -26 -6 -14 C 20 -30 60 -26 84 -4 C 60 6 40 0 20 10 C -10 6 -40 18 -74 8Z', 'rgba(240,252,96,.8)'); }, '#3B6410')); });
/** หญ้าห้อยปากตลิ่งที่ x · side 1 = น้ำอยู่ขวา -1 = น้ำอยู่ซ้าย (raft-river.js) */
export function drawLip(ctx, x, side) { const L = lip(); ctx.save(); ctx.translate(x - side * 24, GROUND_Y - 7); ctx.scale(side, 1); ctx.drawImage(L, 0, 0, L.lw, L.lh); ctx.restore(); }
export function drawFoam(ctx, x, y, k) { const f = foamy(); ctx.drawImage(f, x - f.lw * k / 2, y - f.lh * k, f.lw * k, f.lh * k); }
/** a = ขอบซ้ายบนจอ · soil(s, e) = วาดดินของด่านลงช่วงนั้นก่อน (ก้นแอ่งจึงเป็นดินผืนเดียวกับพื้น) */
export function drawPool(ctx, a, w, soil) {
  const G = GROUND_Y, b = a + w, r = Math.min(w * 0.42, 66), D = Math.min(78, 40 + w * 0.3), t = performance.now() / 1000, bowl = () => { ctx.beginPath(); ctx.moveTo(a, G - 2); ctx.lineTo(a, G + 6); ctx.bezierCurveTo(a + 2, G + D * 0.62, a + r * 0.42, G + D, a + r, G + D); ctx.lineTo(b - r, G + D); ctx.bezierCurveTo(b - r * 0.42, G + D, b - 2, G + D * 0.62, b, G + 6); ctx.lineTo(b, G - 2); ctx.closePath(); };
  ctx.save(); soil(a, b); bowl(); const g = ctx.createLinearGradient(0, G, 0, G + D); g.addColorStop(0, '#7FDCEA'); g.addColorStop(0.12, '#7FDCEA'); g.addColorStop(0.121, '#35D2D8'); g.addColorStop(0.5, '#17B4C2'); g.addColorStop(1, '#0C8A9F'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); bowl(); ctx.clip(); ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(8,112,138,.4)'; ctx.beginPath(); ctx.moveTo(a, G + 26); for (let x = a; x <= b + 8; x += 8) ctx.lineTo(x, G + 27 + 3.4 * Math.sin(x * 0.05 + t * 1.1)); ctx.lineTo(b, G + 42); for (let x = b; x >= a - 8; x -= 8) ctx.lineTo(x, G + 42 + 4 * Math.sin(x * 0.044 + t * 0.9 + 1)); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(a, G + 6); for (let x = a; x <= b + 6; x += 6) ctx.lineTo(x, G + 9 + 1.6 * Math.sin(x * 0.07 + t * 2)); for (let x = b + 6; x >= a; x -= 6) ctx.lineTo(x, G + 12.4 + 2 * Math.sin(x * 0.07 + t * 2) + 1.4 * Math.sin(x * 0.17 - t)); ctx.fill();
  ctx.strokeStyle = 'rgba(214,252,250,.75)'; ctx.lineWidth = 2; for (let i = 0; i < Math.max(2, w / 60); i++) { const x = a + 24 + hash(i * 3.3) * Math.max(10, w - 60) + 5 * Math.sin(t * 0.8 + i), y = G + 27 + (i % 3) * 13; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.quadraticCurveTo(x - 2, y - 4, x + 4, y); ctx.quadraticCurveTo(x + 9, y + 2.6, x + 14, y - 1); ctx.stroke(); }
  for (let i = 0; i < Math.max(1, w / 90); i++) { const p = (t * 0.22 + hash(i * 5.1)) % 1, x = a + 20 + hash(i * 7.9) * (w - 40); ctx.globalAlpha = Math.sin(Math.PI * p); ctx.fillStyle = '#E6FFFE'; ctx.beginPath(); ctx.arc(x + 2 * Math.sin(p * 9), G + D - 12 - p * (D - 28), 2.6 + hash(i) * 1.6, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(90,216,222,.7)'; ctx.beginPath(); ctx.arc(x + 0.8 + 2 * Math.sin(p * 9), G + D - 11.3 - p * (D - 28), 1.6, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
  ctx.strokeStyle = '#4A2A12'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(a, G + 6); ctx.bezierCurveTo(a + 2, G + D * 0.62, a + r * 0.42, G + D, a + r, G + D); ctx.lineTo(b - r, G + D); ctx.bezierCurveTo(b - r * 0.42, G + D, b - 2, G + D * 0.62, b, G + 6); ctx.stroke();
  const L = lip(), f = foamy(); for (const [x, s] of [[a + 17, 0.62], [b - 17, 0.62]]) { const q = s * (1 + 0.05 * Math.sin(t * 2.4 + x * 0)); ctx.drawImage(f, x - f.lw * q / 2, G + 14 - f.lh * q, f.lw * q, f.lh * q); }
  ctx.drawImage(L, a - 24, G - 7, L.lw, L.lh); ctx.save(); ctx.translate(b + 24, G - 7); ctx.scale(-1, 1); ctx.drawImage(L, 0, 0, L.lw, L.lh); ctx.restore(); ctx.restore();
}
