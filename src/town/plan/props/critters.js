// src/town/plan/props/critters.js — สัตว์ในน้ำที่มีชีวิต: เป็ดน้อย ครอบครัวเป็ด กบบนใบบัว กบโผล่หัว ปลาทอง เต่า (ผู้ใช้ 27 ธ.ค. 2026) + เป็ดขาวที่ว่ายทั้งแม่น้ำ (play.js)
//   ภาพแยกเป็นชิ้น (ตัว หัว ปีก ขา เปลือกตา) อบครั้งเดียว แล้วขยับทีละชิ้น · ท่าทางเป็นสูตรของเวลา t ล้วน ๆ ไม่เก็บสถานะ — t = 0 คือท่านิ่งของหน้าจัดเมือง
//   trip() = ว่ายไปพัก ว่ายกลับ ในช่วงว่างรอบจุดที่วาง (room จาก decor.js ไม่ชนบัว/ท่าเรือข้าง ๆ) · ตอนพักสุ่มทำท่าหนึ่งอย่าง
//   plan(t, seed, room) คืนท่า + hits = จังหวะที่โดนน้ำ [เวลา, x, แรง, y] → หยดน้ำกระเด็น (วาดเอง) + คลื่นจริง (stepCritters → river/)
import { G, P, E, TAU, inside, ground, gloss, solid } from './kit.js';
import { pad, POND } from './water.js';
import { bake, put, scaleOf } from '../../picnic/bake.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => u * u * (3 - 2 * u), H = (n, s) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
/** ขึ้นช่วง a→b ค้าง แล้วลงช่วง c→d (0–1 นุ่มหัวท้าย) */
const hold = (u, a, b, c, d) => ease(clamp((u - a) / (b - a))) * (1 - ease(clamp((u - c) / (d - c))));
const pulse = (k, at, w) => hold(k, at, at + w * 0.3, at + w * 0.6, at + w);
export const seedOf = (x) => (Math.abs(Math.round(x * 1.7)) % 997) + 1;
/** กะพริบตา: ทุก 2.5–4 วิ บางทีกะพริบสองที */
const blink = (t, sd) => { const T = 150 + H(1, sd) * 110, q = t + sd * 9, n = Math.floor(q / T), k = q - n * T; return k < 7 || (H(n, sd) > 0.7 && k > 14 && k < 21); };

// ── เส้นทาง: ว่าย → พัก → ว่ายต่อ → พัก → กลับตัว ──
const PAT = [0.05, 0.52, 0.95, 0.46], DIR = [-1, 1, 1, -1];
/** speed = หน่วยต่อเฟรม · rest = พักกี่เฟรม · คืน x, v, d = ทิศที่หัน, was = ทิศก่อนหน้า, k = เฟรมตั้งแต่เริ่มช่วง, mv = ช่วงว่ายยาวกี่เฟรม, r = เฟรมที่พักมา (<0 = ยังว่าย) */
function trip(t, sd, [l, r], speed, rest, slow = 110) {
  const mv = Math.max(slow, ((l + r) * 0.46) / speed), D = mv + rest, T = t + H(1, sd) * D * 4, n = Math.floor(T / D), k = T - n * D;
  const at = (i) => -l + (l + r) * clamp(PAT[((i % 4) + 4) % 4] + (H(i, sd) - 0.5) * 0.12), a = at(n - 1), b = at(n), m = clamp(k / mv);
  return { n, k, mv, D, t0: t - k, x: a + (b - a) * ease(m), v: ((b - a) * 6 * m * (1 - m)) / mv, d: DIR[n & 3], was: DIR[(n - 1) & 3], r: k - mv };
}
/** หันจากทิศเดิมไปทิศใหม่ในกี่เฟรม (ค่า −1..1) */
const turn = (q, w, from = 0) => q.was + (q.d - q.was) * ease(clamp((q.k - from) / w));
/** กลับตัวไม่ให้บางเป็นเส้น */
const side = (f, min = 0.5) => (f < 0 ? -1 : 1) * Math.max(min, Math.abs(f)), ball = (f) => side(f, 0.74);   // หัวกลม = แทบไม่แคบลงตอนหัน

// ── ชิ้นส่วน ──
const cut = (K, px, py, [x0, y0, x1, y1], draw) => ({ box: [(x0 - px) * K - 1.5, (y0 - py) * K - 1.5, (x1 - x0) * K + 3, (y1 - y0) * K + 3], draw(c) { c.scale(K, K); c.translate(-px, -py); draw(c); } });
/** ความละเอียดภาพ: ถามก่อนพลิก/หมุนเสมอ (กลับตัวแล้วแกนแคบลง ห้ามอบภาพใหม่) */
const fine = (c) => Math.round(scaleOf(c) * 50) / 50;
const show = (c, z, key, q) => put(c, bake(`critter:${key}:${z}`, q.box, z, q.draw));
/** ส่วนที่จมน้ำ: เหนือเส้นน้ำเห็นชัด ใต้เส้นน้ำเห็นราง ๆ ผ่านน้ำ (line = ระดับน้ำ โค้งเข้าหาตาเล็กน้อย) */
function dunk(c, line, w, paint, deep = 0.3) {
  const edge = `Q0 ${line + 3.4} ${-w} ${line}`;
  c.save(); c.clip(new Path2D(`M${-w} -90 H${w} V${line} ${edge}Z`)); paint(); c.restore();
  if (deep > 0.02) { c.save(); c.clip(new Path2D(`M${-w} 60 H${w} V${line} ${edge}Z`)); c.globalAlpha *= deep; paint(); c.restore(); }
}
/** วงน้ำรอบตัว */
export function rings(c, rx, ry, w, h, t, ph, a0 = 0.62) {
  c.lineWidth = 1.2; c.lineCap = 'round';
  for (const n of [0, 0.5]) { const p = (((t * 0.0042 + n + ph) % 1) + 1) % 1, k = 1 + 0.4 * p, a = a0 * Math.min(1, p * 5) * (1 - p); if (a < 0.02) continue; c.strokeStyle = `rgba(255,255,255,${a})`; for (const [u, v] of [[-0.42, 0.5], [1.05, 1.95], [2.64, 3.56]]) { c.beginPath(); c.ellipse(rx, ry, w * k, h * k, 0, u, v); c.stroke(); } }
}
/** หยดน้ำกระเด็น + วงน้ำแผ่ ของทุกจังหวะที่เพิ่งโดนน้ำ */
function splash(c, hits, t) {
  hits.forEach(([at, x, k, y = 0], j) => {
    const g = t - at; if (g < 0 || g > 54) return;
    const u = g / 54, R = (6 + k * 3) * (0.35 + 1.1 * Math.sqrt(u)); c.lineWidth = 1.3 * (1 - u) + 0.3; c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; c.beginPath(); c.ellipse(x, y, R, R * 0.27, 0, 0, TAU); c.stroke();
    for (let i = 0, n = Math.round(3 + k * 2.2); i < n; i++) {
      const s = i * 3.1 + j * 17 + (Math.floor(at) % 89), vy = (0.75 + 0.75 * H(1, s)) * Math.sqrt(k) * 0.82, px = x + (H(2, s) - 0.5) * 7 + (H(3, s) - 0.5) * 1.15 * Math.sqrt(k) * g, py = y - vy * g + 0.055 * g * g; if (py > y + 2) continue;
      const q = (0.75 + 0.95 * H(4, s)) * (1 - 0.35 * u); E(c, px, py, q, q * 1.25, 'rgba(196,232,252,.92)'); E(c, px - q * 0.25, py - q * 0.4, q * 0.42, q * 0.46, '#fff');
    }
  });
}
/** ฟองผุดจากใต้น้ำ · a = 0–1 */
function fizz(c, x, y, t, a) { if (a < 0.03) return; for (let i = 0; i < 4; i++) { const p = (t * 0.017 + i * 0.27) % 1, r = (0.8 + 0.5 * (i % 3)) * (0.5 + 0.5 * p); c.globalAlpha = a * Math.min(1, p * 5) * (1 - p) * 1.5; c.strokeStyle = '#EAF7FF'; c.lineWidth = 0.7; c.beginPath(); c.arc(x + (i - 1.5) * 4 + Math.sin(t * 0.08 + i) * 1.2, y - p * 8, r, 0, TAU); c.stroke(); } c.globalAlpha = 1; }

// ════ เป็ด ════
const DU = { sh: '176,104,18', ao: 0.34, aw: 6, lo: 0.3, lw: 8, hi: 0.6, hw: 4 };
const GOLD = { y: ['#FFF3AE', '#FFE07A', '#F8C651', '#EBA938'], wing: ['#FFF9D4', '#FFEBA0', '#F8D064'], sh: DU.sh, line: '220,150,40' };
const SNOW = { y: ['#FFFFFF', '#FFFAEE', '#F1E4D2', '#D9C6BC'], wing: ['#FFFFFF', '#FFF9EC', '#EEDFCB'], sh: '150,116,120', line: '176,146,140' };
/** เงาทาบในตัว ตรงที่หัว/ปีกวางอยู่ */
const press = (c, p, sh, list) => inside(c, p, () => { for (const [x, y, rx, ry, a] of list) ground(c, x, y, rx, ry, a, sh); });
const tint = (c, y0, y1, a, x = -400, w = 2400) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = G(c, 0, y0, 0, y1, `rgba(120,190,230,0)`, `rgba(120,190,230,${a})`); c.fillRect(x, y0, w, 60); c.restore(); };
/** ปากเป็ดหันซ้าย (x, y = มุมปากในภาพ) · open = อ้าปากร้อง */
function beak(c, K, open, upper, mouth, line) {
  const o = { ...DU, sh: '160,70,14', lw: 4 * K, hw: 2.4 * K, aw: 6 * K };
  const [mx, my] = mouth, jaw = (a, sy) => { c.translate(mx, my); c.rotate(a); c.scale(1, sy); c.translate(-mx, -my); };
  if (open) { P(c, `M${mx + 2 * K} ${my - 7 * K} L${mx - 25 * K} ${my - 9 * K} L${mx - 20 * K} ${my + 13 * K} L${mx + 2 * K} ${my + 5 * K}Z`, '#9A3B34'); E(c, mx - 12 * K, my + 5 * K, 9 * K, 3.6 * K, '#FF9C8E', -0.3); c.save(); jaw(-0.5, 0.42); solid(c, upper, G(c, 0, my - 10 * K, 0, my + 12 * K, '#FBA24E', '#DE772B'), o); c.restore(); }   // คางล่างห้อยลง เห็นในปาก
  c.save(); if (open) jaw(0.26, 0.66);
  solid(c, upper, G(c, mouth[0] - 24 * K, mouth[1] - 14 * K, mouth[0] - 18 * K, mouth[1] + 12 * K, '#FFC98A', '#FCA24E', '#E8812E'), o); if (!open) P(c, line, null, 'rgba(170,76,14,.5)', 2.2 * K); c.restore();
}
const lid = (c, x, y, w, col = '#6B4426', lw = 3) => P(c, `M${x - w} ${y - w * 0.15} Q${x} ${y + w * 0.95} ${x + w} ${y - w * 0.15}`, null, col, lw);

/** แม่เป็ด/ลูกเป็ด/เป็ดขาว: พิกัดแม่เป็ดในแผ่นตัวอย่าง (หันซ้าย) */
const mother = (id, K, C, baby) => {
  const o = { ...DU, sh: C.sh }, Y = C.y, cx = 122, by = 576;
  const body = (wet) => (c) => {
    const p = solid(c, 'M66 518 C52 532 48 552 54 570 C62 580 90 585 122 585 C152 585 170 582 178 570 C192 552 196 534 194 520 C192 512 184 512 178 516 C168 524 158 523 146 521 C126 518 112 518 100 520Z', G(c, 100, 510, 126, 586, ...Y), o);
    press(c, p, C.sh, [[92, 520, 48, 17, 0.4], [132, 556, 38, 17, 0.22]]);
    if (wet) inside(c, p, () => { P(c, 'M44 572 Q122 577 200 572 V592 H44Z', 'rgba(120,190,230,.42)'); P(c, 'M44 572 Q122 577 200 572', null, 'rgba(255,255,255,.6)', 3.4); });
  };
  const head = (mode) => (c) => {
    const h = solid(c, 'M50 490 C50 466 68 447 92 447 C117 447 135 466 135 490 C135 512 120 530 94 530 C68 530 50 514 50 490Z', G(c, 74, 447, 106, 530, Y[0], [0.5, Y[1]], Y[2]), o); inside(c, h, () => gloss(c, 72, 464, 10, 6, -0.5, 0.8));
    beak(c, 1, mode === 2, 'M24 494 C26 488 38 490 50 482 C58 482 66 492 65 500 C60 508 50 508 40 505 C30 502 21 500 24 494Z', [62, 497], 'M27 497 C38 500 50 500 63 496');
    if (mode === 1) lid(c, 82, 489, 8.5); else { E(c, 82, 488, 6.2, 8.2, '#4A2A16'); E(c, 80, 484.6, 2.4, 2.8, '#fff'); E(c, 84, 491.4, 1.2, 1.4, 'rgba(255,255,255,.7)'); }
    gloss(c, 94, 501, 11, 8.4, 0, 0.66, '255,138,130');
  };
  return {
    id, K, cx, by, half: 17 * (K / 0.21),
    shadow: cut(K, cx, by, [30, 564, 214, 598], (c) => ground(c, 122, 580, 86, 12, 0.32, POND)),
    body: cut(K, cx, by, [44, 508, 202, 592], body(true)), dry: cut(K, cx, by, [44, 508, 202, 592], body(false)),
    wing: { at: [110, 546], ...cut(K, 110, 546, [96, 526, 172, 576], (c) => { const p = solid(c, 'M104 542 C110 532 134 536 152 534 C164 533 168 540 162 546 C160 558 144 568 128 567 C112 566 102 556 104 542Z', G(c, 116, 534, 130, 566, ...C.wing), { ...o, lw: 5, hw: 3 }); if (!baby) inside(c, p, () => P(c, 'M136 548 Q148 550 160 546 M132 558 Q142 559 150 556', null, `rgba(${C.line},.45)`, 2.6)); }) },
    fan: { at: [126, 540], ...cut(K, 0, 0, [-26, -84, 56, 14], fan(C, o)) },
    head: { at: [98, 524], ...['', 1, 2].map((m) => cut(K, 98, 524, [12, 438, 144, 542], head(+m))) }, feet: [150, 580], fk: 1,
  };
};
/** ปีกกาง (โคน 0,0 ปลายชี้ขึ้น) ขนสามแฉก */
const fan = (C, o) => (c) => {
  const p = solid(c, 'M-12 8 C-22 -16 -18 -52 2 -76 C10 -82 18 -74 18 -62 C26 -70 36 -62 34 -48 C44 -52 50 -42 44 -30 C36 -8 14 12 -12 8Z', G(c, -10, -70, 24, 10, ...C.wing), { ...o, lw: 6, hw: 3 });
  inside(c, p, () => P(c, 'M18 -60 C16 -40 8 -20 -2 -6 M34 -46 C28 -30 16 -14 4 -2', null, `rgba(${C.line},.4)`, 2.6));
};
/** เป็ดน้อยตัวกลมมีจุก (แผ่นริมน้ำ) */
const chick = (() => {
  const K = 0.145, cx = 262, by = 818, Y = ['#FFF09A', '#FFDC5E', '#F6BE3C', '#E9A52E'], C = { wing: ['#FFFBDC', '#FFEEA8', '#F9D56E'], line: '220,150,40' }, o = { ...DU, lw: 10, hw: 5 };
  const body = (wet) => (c) => {
    const p = solid(c, 'M166 744 C146 760 144 788 154 806 C172 832 214 838 262 838 C324 838 366 818 384 782 C394 756 388 740 390 724 C390 700 372 690 358 702 C348 710 346 716 340 716 C322 712 312 708 298 708 C262 712 200 716 166 744Z', G(c, 230, 700, 280, 838, ...Y), o);
    press(c, p, DU.sh, [[222, 738, 88, 26, 0.4], [294, 792, 58, 24, 0.22]]);
    if (wet) inside(c, p, () => { P(c, 'M140 812 C200 834 330 834 396 800 L396 850 L140 850Z', 'rgba(120,190,230,.38)'); P(c, 'M140 812 C200 834 330 834 396 800', null, 'rgba(255,255,255,.55)', 4); });
  };
  const head = (mode) => (c) => {
    solid(c, 'M206 616 C204 596 220 580 236 584 C246 586 252 594 252 602 C262 596 276 602 276 614 C276 622 270 630 260 632Z', G(c, 230, 580, 250, 632, Y[0], Y[1]), { ...o, lw: 6 });
    const h = solid(c, 'M140 676 C140 634 176 604 224 604 C272 604 304 638 304 680 C304 722 268 750 222 750 C172 750 140 716 140 676Z', G(c, 190, 604, 250, 750, Y[0], [0.5, Y[1]], Y[2]), o); inside(c, h, () => gloss(c, 184, 634, 19, 11, -0.5, 0.8));
    beak(c, 1.6, mode === 2, 'M106 684 C110 676 130 680 146 668 C158 668 170 686 168 700 C160 714 140 713 124 707 C108 701 100 692 106 684Z', [162, 694], 'M108 692 C126 700 146 700 166 694');
    if (mode === 1) lid(c, 196, 682, 15, '#6B4426', 5); else { E(c, 196, 680, 11, 14.5, '#4A2A16'); E(c, 192, 674, 4, 5, '#fff'); E(c, 199, 686, 2, 2.4, 'rgba(255,255,255,.7)'); }
    gloss(c, 222, 707, 18, 14, 0, 0.62, '255,138,120');
  };
  return {
    id: 'chick', K, cx, by, half: 19,
    shadow: cut(K, cx, by, [118, 800, 406, 852], (c) => ground(c, 262, 826, 134, 18, 0.34, POND)),
    body: cut(K, cx, by, [138, 688, 398, 844], body(true)), dry: cut(K, cx, by, [138, 688, 398, 844], body(false)),
    wing: { at: [262, 770], ...cut(K, 262, 770, [234, 728, 362, 814], (c) => { const p = solid(c, 'M246 768 C250 744 290 738 338 740 C352 750 344 772 328 778 C334 792 312 808 284 808 C258 806 240 790 246 768Z', G(c, 270, 738, 300, 808, ...C.wing), { ...o, lw: 7 }); inside(c, p, () => P(c, 'M300 762 Q320 764 338 756 M294 784 Q312 786 328 780', null, 'rgba(220,150,40,.45)', 4)); }) },
    fan: { at: [282, 752], ...cut(K, 0, 0, [-46, -146, 98, 26], (c) => { c.scale(1.7, 1.7); fan(C, { ...o, lw: 5, hw: 3 })(c); }) },
    head: { at: [226, 742], ...['', 1, 2].map((m) => cut(K, 226, 742, [84, 572, 314, 762], head(+m))) }, feet: [306, 826], fk: 1.7,
  };
})();
const MOM = mother('mom', 0.21, GOLD), KID1 = mother('kid1', 0.099, GOLD, true), KID2 = mother('kid2', 0.105, GOLD, true), SWAN = mother('snow', 0.18, SNOW);

const POSE = { x: 0, y: 0, rot: 0, face: -1, look: -1, nx: 0, ny: 0, nr: 0, tip: 0, wing: 0, beat: 0, shut: false, quack: false, wag: 0 };
/** ท่าของเป็ดที่เวลา t · AL = ท่าตอนพักยาวกี่เฟรม */
const AL = 175;
function duckPlan(t, sd, room, speed = 0.3) {
  if (!t) return { ...POSE, v: 0, hits: [] };
  const q = trip(t, sd, room, speed, AL + 25), go = clamp(Math.abs(q.v) / speed), s = clamp(q.r / AL), act = Math.floor(H(q.n, sd + 3) * 5), p = { ...POSE, x: q.x, v: q.v, act, hits: [] };
  p.face = turn(q, 24, 10); p.look = turn(q, 13);   // หัวหันก่อน ตัวตามทีหลัง
  p.y = Math.sin(t * 0.062 + sd) * 0.7; p.rot = Math.sin(t * 0.047 + sd) * 0.022 + go * (0.03 + 0.018 * Math.sin(t * 0.19)); p.nx = go * 5 * Math.sin(t * 0.19 + 0.8); p.shut = blink(t, sd); p.wag = Math.sin(t * 0.6) * 0.03 * pulse(q.k % 210, 40, 40);
  if (s <= 0 || s >= 1) return p;
  const T0 = q.t0 + q.mv, at = (u) => T0 + u * AL;
  if (act === 0) {   // มุดหาอาหาร: หัวทิ่มน้ำ ก้นโด่ง ขาตีน้ำ
    p.tip = hold(s, 0.06, 0.2, 0.7, 0.84); p.rot += -1.32 * p.tip + 0.05 * Math.sin(t * 0.33) * p.tip; p.y += -1.5 * p.tip; p.nr = 0.28 * Math.sin(t * 0.85) * pulse(s, 0.84, 0.15); p.shut ||= s > 0.84 && s < 0.97;
    p.hits.push([at(0.13), p.x + 7 * q.d, 2.4], [at(0.86), p.x + 9 * q.d, 2]);
  } else if (act === 1) {   // ยืดตัวกระพือปีก
    p.wing = hold(s, 0.1, 0.22, 0.68, 0.84); p.beat = Math.sin(t * 0.52); p.rot += 0.42 * p.wing; p.y -= (3.2 + 0.9 * p.beat) * p.wing; p.nr = -0.3 * p.wing;
    for (const u of [0.24, 0.38, 0.52, 0.66]) p.hits.push([at(u), p.x - 4 * q.d, 1.5]);
  } else if (act === 2) {   // ร้องก้าบ ๆ
    const k = [0.14, 0.3, 0.46, 0.68].reduce((a, u) => Math.max(a, pulse(s, u, 0.13)), 0); p.quack = k > 0.3; p.ny = -7 * k; p.nr = 0.16 * k; p.wag += 0.05 * Math.sin(t * 0.5) * hold(s, 0.1, 0.2, 0.75, 0.9);
  } else if (act === 3) {   // หันไปไซ้ขนหลัง
    const k = hold(s, 0.06, 0.2, 0.78, 0.92); p.look = q.d * (1 - 2 * k); p.ny = 9 * k; p.nx = 10 * k; p.nr = -k * (0.34 + 0.13 * Math.sin(t * 0.42)); p.shut ||= k > 0.8; p.wing = 0.13 * k * (1 + Math.sin(t * 0.42));
  } else { const k = hold(s, 0.12, 0.2, 0.42, 0.5), g = hold(s, 0.6, 0.68, 0.84, 0.92); p.look = q.d * (1 - 2 * k); p.ny = -4 * (k + g); p.nr = 0.12 * g; }   // เหลียวหลัง แล้วชะเง้อ
  return p;
}
/** ขาพังผืดตอนก้นโด่ง (พิกัดภาพ โคนขา 0,0 ชี้ลง) */
const foot = (c, a) => { c.save(); c.rotate(a); P(c, 'M0 -6 C1 4 0 12 -1 18', null, '#E8812E', 6); P(c, 'M-2 14 C-14 20 -20 30 -16 34 C-10 38 10 38 16 32 C16 26 6 18 2 14Z', '#FBA24E'); P(c, 'M-12 32 Q-6 24 -2 18 M2 33 Q0 26 0 18', null, 'rgba(176,84,20,.5)', 2); c.restore(); };
function paintDuck(c, z, A, p) {
  const K = A.K, to = ([x, y]) => c.translate((x - A.cx) * K, (y - A.by) * K), f = side(p.face);
  c.save(); c.translate(p.x, 0); c.scale(-f, 1); show(c, z, A.id + 'S', A.shadow);
  const all = () => {
    c.save(); c.translate(0, p.y); c.rotate(p.rot);
    const up = p.wing > 0.3, fanAt = (dx, a, dark) => { c.save(); to(A.fan.at); c.translate(dx, 0); c.rotate(a); c.scale(1, (0.55 + 0.45 * clamp((p.wing - 0.3) / 0.4)) * (dark ? 0.94 : 1)); show(c, z, A.id + 'F', A.fan); c.restore(); };
    if (up) fanAt(-3, -0.5 - 0.5 * p.beat, true);
    if (p.tip > 0.3) for (const d of [0, 1]) { c.save(); to(A.feet); c.translate(-d * 5, 0); c.scale(K * A.fk, K * A.fk); foot(c, -0.5 + 0.55 * Math.sin(p.t * 0.36 + d * 2.4)); c.restore(); }
    c.save(); c.rotate(p.wag); show(c, z, A.id + (p.tip > 0.02 ? 'D' : 'B'), p.tip > 0.02 ? A.dry : A.body); c.restore();
    if (up) fanAt(0, -0.1 + 0.62 * p.beat); else { c.save(); to(A.wing.at); c.rotate(-p.wing * 1.1 + p.wag); show(c, z, A.id + 'W', A.wing); c.restore(); }
    c.save(); to(A.head.at); c.translate(p.nx * K, p.ny * K); c.rotate(p.nr); c.scale(ball(p.look) / f, 1); const m = p.quack ? 2 : p.shut ? 1 : 0; show(c, z, A.id + 'H' + m, A.head[m]); c.restore();
    c.restore();
  };
  if (p.tip > 0.02) dunk(c, 0, 40, all, 0.26); else all();
  c.restore();
}
/** ทางน้ำท้ายตัว: สองเส้นถ่างออก ยาวตามความเร็ว (ตอนเครื่องใช้คลื่นจริงไม่ได้ก็ยังเห็นว่าว่ายอยู่) */
function wake(c, x, half, v, t) { const k = clamp(Math.abs(v) * 3.2); if (k < 0.08) return; const d = v > 0 ? 1 : -1; c.lineCap = 'round'; for (const [s, w] of [[1, 1.3], [-1, 0.9]]) { c.strokeStyle = `rgba(255,255,255,${0.5 * k})`; c.lineWidth = w; c.beginPath(); c.moveTo(x - d * half * 0.7, s * 2.2); c.quadraticCurveTo(x - d * (half + 7), s * (3.2 + 0.4 * Math.sin(t * 0.1)), x - d * (half + 8 + 9 * k), s * 5.4); c.stroke(); } }
const duckOf = (A, speed) => ({
  plan: (t, sd, room) => duckPlan(t, sd, room, speed),
  paint(c, t, sd, p, z) { p.t = t; wake(c, p.x, A.half, p.v, t); rings(c, p.x, 1, A.half * 1.1, A.half * 0.27, t, sd * 0.137, 0.5); paintDuck(c, z, A, p); splash(c, p.hits, t); },
});

// ── ครอบครัวเป็ด: ลูกว่ายตามหลังแม่ แม่กลับตัว ลูกก็วนตาม ──
const BROOD = [KID1, KID2], GAPS = [47, 30];
const family = {
  plan(t, sd, room) {
    if (!t) return { ...POSE, x: -13, v: 0, hits: [], kids: [{ ...POSE, x: 34, y: -3 }, { ...POSE, x: 17, y: 2 }] };
    const inner = [Math.max(6, room[0] - 8), Math.max(6, room[1] - 8)], p = duckPlan(t, sd, inner, 0.27);
    p.kids = GAPS.map((gap, i) => {
      const lag = 16 + 22 * (1 - i), T = Math.max(1, t - lag), m = duckPlan(T, sd, inner, 0.27), at = (u) => { const q = trip(Math.max(1, u), sd, inner, 0.27, AL + 25); return q.x - turn(q, 120, 6) * gap; };
      const v = (at(T + 4) - at(T - 4)) / 8, q = { ...m, x: at(T), v }; q.y += Math.sin(t * 0.13 + i * 2) * 0.5 + (i ? 2 : -3);
      if (m.act > 1) { q.look = m.face; q.quack = m.quack; q.ny = m.ny * 0.6; q.nx = q.wing = q.nr = 0; }
      if (q.wing) q.beat = Math.sin(t * 0.7 + i); q.shut = blink(t, sd + 31 + i * 7); q.hits = m.hits.filter((_, j) => j % 2 === 0).map(([a, x, k]) => [a + lag, x - m.x + q.x, k * 0.5]); return q;
    });
    p.hits = p.hits.concat(p.kids.flatMap((q) => q.hits)); return p;
  },
  paint(c, t, sd, p, z) {
    const own = p.hits; p.t = t;
    const kid = (i) => { const q = p.kids[i], A = BROOD[i], y = i ? 2 : -3; q.t = t; c.save(); c.translate(0, y); q.y -= y; wake(c, q.x, 8, q.v, t); rings(c, q.x, 1, 9, 2.2, t, sd * 0.137 + 0.3 * i, 0.5); paintDuck(c, z, A, q); q.y += y; c.restore(); };
    kid(0); wake(c, p.x, MOM.half, p.v, t); rings(c, p.x, 1, 18, 4.6, t, sd * 0.137, 0.5); paintDuck(c, z, MOM, p); kid(1); splash(c, own, t);
  },
};

// ════ ปลาทอง ════
const FI = { sh: '178,72,16', ao: 0.3, aw: 5, lo: 0.3, lw: 8, hi: 0.5, hw: 4 }, FK = 0.19;
const fishTail = (c) => {
  for (const d of ['M0 0 C10 -26 24 -44 48 -48 C66 -48 74 -34 62 -24 C50 -14 26 -8 0 0Z', 'M0 0 C28 -8 60 -10 76 10 C86 26 74 40 56 36 C34 30 20 14 0 0Z']) {
    const p = solid(c, d, G(c, 0, 0, 66, 0, '#FBA258', [0.4, '#FFCB94'], '#FFEBCB'), { ...FI, ao: 0.24, lw: 5, hw: 3 });
    inside(c, p, () => { for (const [x, y] of [[60, -40], [66, -26], [74, 14], [64, 32], [50, -46]]) P(c, `M4 0 Q${x * 0.5} ${y * 0.36} ${x} ${y}`, null, 'rgba(238,132,56,.34)', 3); });
  }
};
const fishBody = (c) => {
  solid(c, 'M752 512 C756 488 770 476 786 477 C794 480 790 500 776 512Z', G(c, 770, 476, 766, 512, '#FFDCAE', '#FBA25A'), { ...FI, lw: 4, hw: 2.4 });
  const p = solid(c, 'M706 566 C704 538 724 514 758 506 C784 501 808 503 816 508 C826 512 818 530 806 548 C790 570 766 586 738 586 C718 586 708 580 706 566Z', G(c, 730, 506, 772, 586, '#FFBC7A', [0.42, '#FF9A52'], '#EC7A34'), FI);
  inside(c, p, () => {
    P(c, 'M768 588 C782 568 800 546 818 520 L826 560 L790 596Z', 'rgba(255,236,196,.7)'); gloss(c, 732, 532, 13, 6, -0.7, 0.62, '255,246,220'); gloss(c, 760, 516, 8, 3.6, -0.3, 0.6, '255,246,220');
    for (const [x, y] of [[772, 526], [786, 522], [782, 540], [794, 534], [770, 542]]) P(c, `M${x - 6} ${y - 4} Q${x + 4} ${y - 4} ${x + 3} ${y + 6}`, null, 'rgba(255,240,204,.85)', 3);
    gloss(c, 762, 574, 10, 6, 0, 0.5, '255,120,110');
  });
  E(c, 745, 569, 7, 8, '#4A2414'); E(c, 742.6, 566, 2.6, 3, '#fff'); E(c, 711, 558, 3, 6, '#4A2414'); E(c, 710, 555, 1.1, 1.8, '#fff'); P(c, 'M718 580 Q722 582 726 580', null, 'rgba(150,56,20,.7)', 2.4);
};
const finArt = (c) => solid(c, 'M784 562 C798 548 820 544 825 554 C826 566 808 574 790 570Z', G(c, 786, 550, 820, 572, '#FBA45C', '#FFD9A8'), { ...FI, lw: 4, hw: 2.4 });
/** ม่านน้ำบาง ๆ บนตัวปลา (ว่ายอยู่ใต้ผิว) */
const veil = (draw) => (c) => { draw(c); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(126,200,236,.08)'; c.fillRect(600, 380, 420, 320); };
const wholeFish = (c) => { c.save(); c.translate(812, 512); fishTail(c); c.restore(); fishBody(c); }, FBOX = [700, 456, 902, 592];
const FISH = { wet: cut(FK, 780, 536, FBOX, veil(wholeFish)), dry: cut(FK, 780, 536, FBOX, wholeFish), finW: cut(FK, 786, 566, [780, 542, 830, 578], veil(finArt)), finD: cut(FK, 786, 566, [780, 542, 830, 578], finArt), shadow: cut(FK, 780, 536, [690, 520, 890, 560], (c) => ground(c, 786, 540, 96, 18, 0.4, POND)) };
/** ตัวปลาสะบัดเป็นคลื่นจากหัวไปหาง: ตัดภาพเป็นซี่แนวตั้ง เลื่อนขึ้นลงทีละซี่ (หัวแทบไม่ขยับ หางแกว่งสุด) */
function swimFish(c, z, dry, t, power, squeeze) {
  const q = dry ? FISH.dry : FISH.wet, e = bake(`critter:fish${dry ? 'D' : 'W'}:${z}`, q.box, z, q.draw), [bx, by, bw, bh] = q.box, N = 14, sw = e.cv.width / N;
  const lift = (u) => power * (0.25 + 2.6 * u * u) * Math.sin(t * 0.2 - u * 3.4), X = (u) => bx + bw * u * (u > 0.55 ? 1 - squeeze * (u - 0.55) : 1);
  for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, a = lift(u0), b = lift(u1), x0 = X(u0), w = X(u1) - x0; c.save(); c.transform(1, (b - a) / Math.max(0.2, w), 0, 1, x0, by + a); c.drawImage(e.cv, i * sw, 0, Math.min(sw + 1, e.cv.width - i * sw), e.cv.height, 0, 0, w * (Math.min(sw + 1, e.cv.width - i * sw) / sw), bh); c.restore(); }
  c.save(); c.translate((786 - 780) * FK, (566 - 536) * FK + lift(0.5) * 0.8); c.rotate(-0.1 + 0.5 * Math.sin(t * 0.17 + 1)); show(c, z, dry ? 'finD' : 'finW', dry ? FISH.finD : FISH.finW); c.restore();
}
const LEAP = 58;
const goldfish = {
  plan(t, sd, room) {
    if (!t) return { x: 0, y: 0, v: 0, face: -1, rot: 0.12, deep: 0, air: 0, power: 0, squeeze: 0, hits: [] };
    const q = trip(t, sd, room, 0.34, 130), h = H(q.n, sd + 5), go = clamp(Math.abs(q.v) / 0.34), p = { x: q.x, v: q.v, face: turn(q, 20), hits: [], air: 0, deep: 0, kiss: 0 };
    p.y = Math.sin(t * 0.027 + sd) * 1.6; p.rot = 0.12 + 0.05 * Math.sin(t * 0.04 + sd); p.power = 0.45 + 0.75 * go; p.squeeze = 0.35 + 0.35 * Math.sin(t * 0.2 - 3);
    if (h < 0.3 && room[0] + room[1] > 24) {   // กระโดดพ้นน้ำเป็นวงโค้ง
      const T = q.k - q.mv * 0.5 + LEAP / 2, u = clamp(T / LEAP), lead = 17 * q.d * (ease(u) - 0.5) * hold(T, -46, -4, LEAP + 10, LEAP + 60); p.x += lead; p.deep = 0.75 * hold(T, -52, -16, -10, 0);
      if (T > 0 && T < LEAP) { p.air = 1; p.y = -34 * 4 * u * (1 - u) + 2; p.rot = 1.12 * (1 - 2 * u); p.power = 1.3; } else p.y += 4 * p.deep + 5 * hold(T, LEAP, LEAP + 8, LEAP + 14, LEAP + 50);
      const t0 = q.t0 + q.mv * 0.5 - LEAP / 2, mid = trip(t0 + LEAP / 2, sd, room, 0.34, 130).x; p.hits.push([t0 + 1, mid - 10 * q.d, 3], [t0 + LEAP - 2, mid + 10 * q.d, 4.6]);
    } else if (h < 0.62) { p.deep = hold(q.k / q.mv, 0.08, 0.3, 0.66, 0.95); p.y += 5 * p.deep; p.rot -= 0.22 * (hold(q.k / q.mv, 0.02, 0.12, 0.2, 0.34) - hold(q.k / q.mv, 0.62, 0.74, 0.84, 0.98)); }   // ดำลงไปแล้วค่อยเชิดขึ้น
    if (q.r > 12 && H(q.n, sd + 8) < 0.6) { const s = q.r / 118; p.kiss = hold(s, 0.05, 0.3, 0.7, 0.95); p.rot += 0.42 * p.kiss; p.y += 1.5 * p.kiss; }   // เชิดหน้าขึ้นมาตอดผิวน้ำ
    return p;
  },
  paint(c, t, sd, p, z) {
    const f = side(p.face);
    c.save(); c.translate(p.x, 3); c.globalAlpha = 1 - 0.55 * p.air; show(c, z, 'fishS', FISH.shadow); c.restore();
    if (!p.air && p.deep < 0.4) { rings(c, p.x, 1, 16, 4.4, t, sd * 0.137, 0.5 * (1 - p.deep * 2.5)); wake(c, p.x, 12, p.v * (1 - p.deep * 2), t); }
    if (p.kiss > 0.5) { const m = p.x + 13 * p.face; for (const o of [0, 0.5]) { const u = (t * 0.018 + o) % 1; c.strokeStyle = `rgba(255,255,255,${0.75 * (1 - u) * p.kiss})`; c.lineWidth = 1; c.beginPath(); c.ellipse(m, -4, 1.5 + 6 * u, 0.6 + 1.8 * u, 0, 0, TAU); c.stroke(); } }
    c.save(); c.translate(p.x, p.y); c.scale(-f, 1); c.rotate(p.rot); c.globalAlpha *= 1 - 0.32 * p.deep; swimFish(c, z, p.air, t, p.power, p.squeeze); c.restore();
    if (p.air) for (let i = 0; i < 5; i++) { const g = (t * 0.03 + i * 0.2) % 1, X = p.x - p.face * 6 + (H(i, sd) - 0.5) * 14, Y = p.y + 4 + 16 * g; if (Y < 2) { c.globalAlpha = 1 - g; E(c, X, Y, 0.9, 1.2, '#DFF3FF'); c.globalAlpha = 1; } }   // น้ำหยดจากตัวกลางอากาศ
    fizz(c, p.x + 12 * p.face, 0, t, 0.8 * p.deep); splash(c, p.hits, t);
  },
};

// ════ เต่า ════
const TK = 0.2, SK = ['#FFF7D8', '#FBE8B4', '#EBCB88'], TO = { sh: '160,112,44', ao: 0.36, aw: 5, lo: 0.26, lw: 7, hi: 0.6, hw: 4 }, tcut = (px, py, box, f) => ({ at: [(px - 1092) * TK, (py - 574) * TK], ...cut(TK, px, py, box, f) });
const TURTLE = {
  shadow: tcut(1092, 574, [980, 560, 1206, 596], (c) => ground(c, 1092, 578, 108, 13, 0.34, POND)),
  leg: tcut(1152, 564, [1142, 546, 1202, 586], (c) => { solid(c, 'M1150 566 C1160 552 1184 552 1194 562 C1198 572 1184 578 1168 576 C1158 574 1150 572 1150 566Z', G(c, 0, 552, 0, 578, ...SK), TO); tint(c, 562, 578, 0.4); }),
  ...Object.fromEntries([0, 1].map((shut) => ['head' + shut, tcut(1064, 562, [980, 496, 1084, 588], (c) => {
    const h = solid(c, 'M990 538 C990 518 1006 505 1026 505 C1050 506 1062 522 1062 544 C1068 560 1078 570 1064 578 C1040 580 1016 574 1002 562 C994 554 990 548 990 538Z', G(c, 1008, 505, 1040, 580, ...SK), TO);
    inside(c, h, () => { gloss(c, 1010, 520, 9, 6, -0.6, 0.8, '255,255,255'); gloss(c, 1035, 547, 10, 8, 0, 0.7, '255,140,130'); ground(c, 1072, 556, 20, 26, 0.34, '160,112,44'); });
    if (shut) { lid(c, 1025, 535, 7.5, '#6A4022', 3); lid(c, 999, 529, 3.4, '#6A4022', 2.6); } else { E(c, 1025, 535, 5.4, 6.6, '#4A2A16'); E(c, 1023, 532, 2.1, 2.4, '#fff'); E(c, 998.6, 528, 2.6, 3.6, '#4A2A16'); }
    P(c, 'M1000 539 Q1006 548 1014 540', null, '#7A4428', 3); tint(c, 566, 580, 0.36);
  })])),
  shell: tcut(1092, 574, [1044, 474, 1192, 578], (c) => {
    const p = solid(c, 'M1050 510 C1062 494 1084 482 1108 482 C1140 482 1168 502 1176 532 C1184 536 1186 546 1180 552 C1160 566 1124 572 1096 570 C1076 568 1062 556 1060 540 C1058 526 1050 520 1050 510Z', G(c, 1084, 482, 1130, 572, '#CFE08A', [0.4, '#A5C763'], [0.8, '#7FAA4C'], '#64923F'), { sh: '58,92,30', ao: 0.4, aw: 6, lo: 0.3, lw: 8, hi: 0.5, hw: 4 });
    inside(c, p, () => {
      const rim = 'M1052 508 C1070 512 1074 530 1084 542 C1110 556 1150 552 1178 534'; P(c, `${rim} L1200 580 H1040Z`, 'rgba(214,232,140,.42)');
      const seg = `${rim} M1084 492 L1098 507 C1108 510 1120 510 1130 507 L1138 490 M1098 507 C1090 518 1087 530 1086 542 M1130 507 C1140 518 1146 534 1148 549`;
      c.save(); c.translate(0.6, 2); P(c, seg, null, 'rgba(240,252,190,.55)', 2.6); c.restore(); P(c, seg, null, 'rgba(66,104,36,.6)', 3); gloss(c, 1078, 500, 9, 4, -0.6, 0.6); gloss(c, 1118, 496, 13, 5, 0, 0.42);
    }); tint(c, 562, 576, 0.3);
  }),
  arm: tcut(1074, 562, [1046, 546, 1112, 606], (c) => { solid(c, 'M1056 566 C1066 554 1084 556 1090 566 C1092 578 1102 586 1100 592 C1090 600 1070 594 1062 586 C1056 580 1052 574 1056 566Z', G(c, 1064, 556, 1088, 598, ...SK), TO); }),
};
const turtle = {
  plan(t, sd, room) {
    if (!t) return { x: 0, y: 0, v: 0, face: -1, look: -1, rot: 0, sink: 0, hx: 0, hy: 0, hr: 0, arm: 0, leg: 0, shut: false, hits: [] };
    const q = trip(t, sd, room, 0.19, 210), h = H(q.n, sd + 5), go = clamp(Math.abs(q.v) / 0.19), s = clamp(q.r / 200), row = Math.sin(t * 0.085 + sd), p = { x: q.x, v: q.v, hits: [], sink: 0, hx: 0, hy: 0, hr: 0 };
    p.face = turn(q, 34, 12); p.look = turn(q, 18); p.y = Math.sin(t * 0.05 + sd) * 0.8; p.rot = Math.sin(t * 0.04 + sd) * 0.02 + go * 0.03 * row; p.shut = blink(t, sd);
    p.arm = go * 0.62 * row; p.leg = go * 0.55 * Math.sin(t * 0.085 + sd + 2.2); p.hx = go * (-1.5 - 1.2 * row); p.hr = 0.04 * Math.sin(t * 0.05);
    if (h < 0.4) { const T = q.t0; p.sink = 27 * hold(q.k / q.mv, 0.12, 0.3, 0.72, 0.88); const at = (u) => trip(T + u * q.mv, sd, room, 0.19, 210).x; p.hits.push([T + 0.26 * q.mv, at(0.26), 1.2], [T + 0.77 * q.mv, at(0.77), 2.2]); }   // ดำน้ำไปโผล่อีกที่
    if (s > 0 && s < 1) {
      const a = Math.floor(H(q.n, sd + 9) * 3);
      if (a === 0) { const k = hold(s, 0.1, 0.22, 0.78, 0.9); p.arm = -k * (2.3 + 0.46 * Math.sin(t * 0.24)); p.up = k; p.hy = -1.4 * k; p.hr = 0.14 * k; }   // ยกขาหน้าโบกทักทาย
      else if (a === 1) { const k = hold(s, 0.08, 0.2, 0.44, 0.54), g = hold(s, 0.6, 0.7, 0.86, 0.96); p.look = q.d * (1 - 2 * k); p.hy = -2.6 * (k + g); p.hx = -1.6 * g; p.hr = 0.16 * g; }   // ชะเง้อเหลียวซ้ายแลขวา
      else { const k = hold(s, 0.1, 0.3, 0.8, 0.94); p.shut ||= k > 0.6; p.hy = 1.6 * k + 0.6 * k * Math.sin(t * 0.045); p.hx = 2.6 * k; p.hr = -0.1 * k; }   // งีบ หดหัวนิด ๆ
    }
    return p;
  },
  paint(c, t, sd, p, z) {
    const f = side(p.face), up = 1 - clamp(p.sink / 22), at = (q, dx = 0, dy = 0) => c.translate(q.at[0] + dx, q.at[1] + dy);
    if (up > 0.1) { wake(c, p.x, 20, p.v * up, t); rings(c, p.x, 0.5, 23, 5.4, t, sd * 0.137, 0.5 * up); }
    c.save(); c.translate(p.x, 0); c.scale(-f, 1); c.globalAlpha *= 0.4 + 0.6 * up; show(c, z, 'turS', TURTLE.shadow); c.globalAlpha = 1;
    const all = () => {
      c.save(); c.translate(0, p.y + p.sink); c.rotate(p.rot);
      c.save(); at(TURTLE.leg); c.rotate(p.leg); show(c, z, 'turL', TURTLE.leg); c.restore();
      const hd = () => { c.save(); at(TURTLE.head0, p.hx, p.hy); c.rotate(p.hr); c.scale(ball(p.look) / f, 1); show(c, z, 'turH' + +!!p.shut, TURTLE['head' + +!!p.shut]); c.restore(); }; hd();
      show(c, z, 'turB', TURTLE.shell);
      c.save(); at(TURTLE.arm, 0, -3.4 * (p.up || 0)); c.rotate(p.arm); show(c, z, 'turA', TURTLE.arm); c.restore();
      c.restore();
    };
    dunk(c, 1.6, 40, all, 0.62 - 0.4 * clamp(p.sink / 20)); c.restore();
    fizz(c, p.x + 10 * p.face, 1, t, 1 - up); splash(c, p.hits, t);
  },
};

// ════ กบ ════
const FR = { sh: '84,104,20', ao: 0.36, aw: 6, lo: 0.3, lw: 9, hi: 0.55, hw: 4.6 }, FC = ['#E7F08C', '#CADB60', '#A3BE48', '#86A63E'], BK = 0.15, fcut = (px, py, box, f) => ({ at: [(px - 1282) * BK, (py - 812) * BK], ...cut(BK, px, py, box, f) }), both = (c, f) => { for (const d of [1, -1]) { c.save(); c.translate(1290, 0); c.scale(d, 1); c.translate(-1290, 0); f(d); c.restore(); } };
const eyeball = (k) => (c) => { E(c, 0, 0, 14.5 * k, 17.5 * k, '#43290F'); E(c, -5 * k, -8 * k, 5.4 * k, 6.4 * k, '#fff'); E(c, 4.4 * k, 8 * k, 2.6 * k, 3 * k, 'rgba(255,255,255,.75)'); };
const FROG = {
  pad: fcut(1282, 812, [1088, 750, 1480, 880], (c) => { pad(c, 1282, 812, 184, 54, 158); }),
  shade: fcut(1290, 806, [1160, 780, 1420, 832], (c) => E(c, 1290, 806, 118, 20, 'rgba(60,96,30,.34)')),
  legs: fcut(1290, 812, [1178, 712, 1402, 820], (c) => { both(c, () => solid(c, 'M1236 730 C1204 720 1182 742 1186 770 C1190 786 1200 794 1210 796 C1194 796 1192 808 1208 811 C1224 813 1244 810 1258 802Z', G(c, 1200, 724, 1240, 810, FC[0], FC[1], FC[2]), FR)); solid(c, 'M1234 728 H1346 C1348 764 1338 796 1324 806 H1256 C1242 796 1232 764 1234 728Z', G(c, 0, 728, 0, 806, FC[1], FC[2]), FR); }),
  head: fcut(1290, 736, [1166, 570, 1414, 748], (c) => {
    const h = solid(c, 'M1199 628 C1188 600 1206 578 1232 577 C1252 576 1264 588 1267 602 C1280 598 1300 598 1313 602 C1316 588 1328 576 1348 577 C1374 578 1392 600 1381 628 C1399 642 1409 664 1407 684 C1403 712 1380 730 1350 737 C1326 743 1254 743 1230 737 C1200 730 1177 712 1173 684 C1171 664 1181 642 1199 628Z', G(c, 1250, 577, 1310, 740, FC[0], [0.45, FC[1]], [0.85, FC[2]], FC[3]), FR);
    inside(c, h, () => { gloss(c, 1212, 592, 12, 7, -0.7, 0.8); gloss(c, 1338, 587, 12, 6, -0.3, 0.6); gloss(c, 1210, 661, 21, 18, 0, 0.62, '255,142,128'); gloss(c, 1366, 661, 21, 18, 0, 0.62, '255,142,128'); });
  }),
  belly: fcut(1290, 806, [1222, 664, 1358, 822], (c) => { P(c, 'M1226 728 C1222 694 1254 670 1290 670 C1326 670 1358 694 1354 728 C1342 742 1314 744 1309 764 L1303 806 H1277 L1271 764 C1266 744 1238 742 1226 728Z', G(c, 0, 670, 0, 806, '#FFFBE0', [0.55, '#FFF0C0'], '#F0D494')); }),
  arms: fcut(1290, 812, [1224, 738, 1356, 824], (c) => both(c, () => solid(c, 'M1232 746 C1227 772 1238 800 1250 810 C1258 820 1276 820 1280 806 C1282 792 1274 772 1270 748Z', G(c, 1236, 738, 1266, 818, FC[1], FC[1], FC[2]), FR))),
  mouth: fcut(1290, 656, [1258, 632, 1322, 678], (c) => { const m = new Path2D('M1267 642 C1280 648 1300 648 1312 642 C1314 660 1304 670 1290 670 C1276 670 1265 660 1267 642Z'); P(c, m, '#7E3422'); inside(c, m, () => E(c, 1290, 668, 17, 13, '#FF9C8E')); }),
  smile: fcut(1290, 656, [1252, 632, 1328, 682], (c) => P(c, 'M1262 644 Q1290 672 1318 644', null, '#6E3A1E', 5.4)),
  eye: { ...cut(BK, 0, 0, [-16, -20, 16, 20], eyeball(1)) },
  // ลอยตัวกลางอากาศ: แขนกาง ขาเหยียด
  fly: fcut(1290, 806, [1140, 712, 1440, 916], (c) => {
    both(c, () => { solid(c, 'M1264 782 C1236 790 1212 814 1214 836 C1216 850 1232 862 1236 878 C1218 884 1202 898 1210 906 C1226 912 1254 906 1260 892 C1262 872 1244 850 1246 836 C1254 824 1270 816 1280 806Z', G(c, 1214, 790, 1256, 900, FC[1], FC[2]), FR); solid(c, 'M1250 742 C1224 740 1198 734 1178 722 C1166 716 1152 722 1156 733 C1146 741 1152 753 1166 751 C1190 766 1224 778 1254 772Z', G(c, 0, 720, 0, 776, FC[0], FC[1], FC[2]), FR); });
    solid(c, 'M1234 726 H1346 C1352 764 1340 802 1320 816 H1260 C1240 802 1228 764 1234 726Z', G(c, 0, 728, 0, 814, FC[1], FC[2]), FR);
    P(c, 'M1244 724 C1246 772 1262 806 1290 808 C1318 806 1334 772 1336 724Z', G(c, 0, 724, 0, 806, '#FFFBE0', [0.55, '#FFF0C0'], '#F0D494'));
  }),
};
const EYES = [[1232, 613], [1345, 613]];
/** ทั้งตัว (จุดยืน = กลางใบบัว) p: br = หายใจ · squat 0–1 · gx/gy = ลูกตามอง · sac = ถุงคางพอง · fly = กลางอากาศ */
function paintFrog(c, z, p) {
  const at = (q, dx = 0, dy = 0) => c.translate(q.at[0] + dx, q.at[1] + dy), piece = (key, q, dx, dy, r = 0, sx = 1, sy = 1) => { c.save(); at(q, dx, dy); if (r) c.rotate(r); c.scale(sx, sy); show(c, z, 'frog' + key, q); c.restore(); };
  const s = p.squat || 0, br = p.br || 0, hy = 5.4 * s - 0.35 * br + (p.hy || 0), hx = p.hx || 0, hr = p.hr || 0;
  if (p.fly) piece('Y', FROG.fly, 0, 0); else piece('L', FROG.legs, 0, 0, 0, 1 + 0.1 * s, 1 - 0.2 * s);
  c.save(); at(FROG.head, hx, hy); c.rotate(hr); c.scale(1 + 0.05 * s + 0.004 * br, 1 - 0.07 * s); show(c, z, 'frogH', FROG.head); c.translate(-FROG.head.at[0], -FROG.head.at[1]);
  for (const [x, y] of EYES) { const X = (x - 1282) * BK, Y = (y - 812) * BK; if (p.shut) { c.save(); c.translate(X, Y); c.scale(BK, BK); lid(c, 0, -2, 17, '#5A3A14', 6); c.restore(); } else { c.save(); c.translate(X + (p.gx || 0), Y + (p.gy || 0)); show(c, z, 'frogE', FROG.eye); c.restore(); } }
  c.restore();
  if (!p.fly) piece('T', FROG.belly, 0, 0, 0, 1 + 0.035 * br + 0.1 * s, (1 + 0.02 * br) * (1 - 0.2 * s));
  c.save(); at(FROG.head, hx, hy); c.rotate(hr); c.translate(-FROG.head.at[0], -FROG.head.at[1]); at(FROG.mouth); c.scale(p.open || 1, p.open || 1); show(c, z, p.smile ? 'frogN' : 'frogM', p.smile ? FROG.smile : FROG.mouth); c.restore();
  if (p.sac > 0.02) sacAt(c, 1.2, -13.4 + hy, 8.6 * p.sac, 7.4 * p.sac);
  if (!p.fly) piece('A', FROG.arms, 0, 0, 0, 1 + 0.08 * s, 1 - 0.18 * s);
}
/** ถุงคางพองตอนร้อง: ฟองครีมใส มีแสงในตัว */
function sacAt(c, x, y, rx, ry) { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 0, x, y, rx); g.addColorStop(0, '#FFFFF2'); g.addColorStop(0.55, '#FBF3C4'); g.addColorStop(1, '#E2CF86'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); E(c, x - rx * 0.36, y - ry * 0.42, rx * 0.2, ry * 0.15, 'rgba(255,255,255,.95)', -0.5); }

// ── กบโผล่หัว ──
const PK = 0.2, pcut = (box, f) => cut(PK, 516, 578, box, f), PO = { sh: '84,104,20', ao: 0.34, aw: 5, lo: 0.28, lw: 8, hi: 0.55, hw: 4 };
const PEEK = {
  shadow: pcut([412, 566, 620, 598], (c) => ground(c, 516, 582, 98, 11, 0.36, POND)),
  dome: pcut([418, 492, 616, 592], (c) => {
    const p = solid(c, 'M426 572 C430 552 440 540 450 532 C446 514 456 499 476 499 C488 499 496 506 499 514 C510 512 526 512 537 515 C540 506 550 499 561 499 C582 500 590 516 585 534 C596 544 604 556 607 574 C590 588 444 588 426 572Z', G(c, 490, 499, 530, 586, '#E9F19A', [0.4, '#CFE070'], [0.8, '#AECB56'], '#8FB04A'), PO);
    inside(c, p, () => { E(c, 509, 523, 5.4, 4, 'rgba(120,160,60,.5)'); E(c, 526, 523, 5.4, 4, 'rgba(120,160,60,.5)'); gloss(c, 462, 507, 8, 4.6, -0.6, 0.8); gloss(c, 548, 507, 8, 4.6, -0.6, 0.7); gloss(c, 456, 555, 15, 12, 0, 0.72, '255,146,136'); gloss(c, 573, 556, 15, 12, 0, 0.72, '255,146,136'); });
  }),
  eye: cut(PK, 0, 0, [-13, -15, 13, 15], (c) => { E(c, 0, 0, 10.4, 12.4, '#43290F'); E(c, -3.4, -5.4, 3.8, 4.4, '#fff'); E(c, 3, 6, 1.9, 2.2, 'rgba(255,255,255,.75)'); }),
};
/** หัวกบเหนือน้ำ: sink = จมลงกี่หน่วย · puff = แก้มพอง */
function paintPeek(c, z, p) {
  const up = 1 - clamp(p.sink / 15);
  c.save(); c.globalAlpha *= 0.35 + 0.65 * up; show(c, z, 'peekS', PEEK.shadow); c.restore(); if (up < 0.02) return;
  const all = () => {
    c.save(); c.translate(0, p.sink + p.y); c.rotate(p.hr || 0);
    if (p.puff > 0.02) for (const d of [-1, 1]) sacAt(c, d * (13 + 3 * p.puff), -3.6, 5.8 * p.puff, 5.2 * p.puff);
    c.scale(1 + 0.05 * (p.puff || 0) + 0.012 * p.br, 1 - 0.03 * (p.puff || 0) + 0.02 * p.br); show(c, z, 'peekD', PEEK.dome);
    for (const x of [474, 562]) { c.save(); c.translate((x - 516) * PK, (524 - 578) * PK); if (p.shut) { c.scale(PK, PK); lid(c, 0, -2, 12, '#5A3A14', 4.6); } else { c.translate(p.gx || 0, p.gy || 0); show(c, z, 'peekE', PEEK.eye); } c.restore(); }
    c.save(); c.scale(PK, PK); c.translate(-516, -578); P(c, p.puff > 0.3 ? 'M504 556 Q513 561 523 556' : 'M498 549 Q513 566 530 549', null, '#6E3A1E', 4.4); c.restore(); c.restore();
  };
  dunk(c, 0, 34, all, 0.42);
}
const peek = {
  plan(t, sd, room) {
    if (!t) return { x: 0, y: 0, v: 0, sink: 0, puff: 0, br: 0, gx: 0, gy: 0, shut: false, hits: [] };
    const q = trip(t, sd, room, 0.42, 270, 80), s = clamp(q.r / 262), far = room[0] + room[1] > 14, under = far ? hold(q.k, 0, 26, q.mv - 4, q.mv + 24) : 0, p = { x: q.x, v: q.v * 0.4, y: Math.sin(t * 0.045 + sd) * 0.9, sink: 21 * under, puff: 0, hits: [], shut: blink(t, sd), gx: 0, gy: 0 };
    p.br = Math.sin(t * 0.09); if (far) p.hits.push([q.t0 + 16, trip(q.t0 + 16, sd, room, 0.42, 270, 80).x, 0.9], [q.t0 + q.mv + 8, trip(q.t0 + q.mv + 8, sd, room, 0.42, 270, 80).x, 1.8]);
    const a = Math.floor(H(q.n, sd + 5) * 4), T0 = q.t0 + q.mv, L = 262;
    if (s > 0.12 && s < 1) {
      const g = hold(s, 0.14, 0.2, 0.34, 0.4) - hold(s, 0.44, 0.5, 0.64, 0.7); p.gx = 0.62 * g; p.hr = 0.05 * g;   // กลอกตาซ้ายขวา
      if (a === 1) { p.puff = [0.2, 0.42, 0.64].reduce((m, u) => Math.max(m, pulse(s, u, 0.17)), 0); p.gx = 0; p.hr = 0; }   // ร้องอ๊บ ๆ แก้มพอง
      else if (a === 2) p.sink = Math.max(p.sink, 7.6 * hold(s, 0.42, 0.52, 0.74, 0.84));   // จมเหลือแต่ตา แอบมอง
      else if (a === 3) { const k = (s - 0.45) * L, F = 46, u = clamp(k / F); if (u > 0 && u < 1) { p.fly = true; p.up = 30 * 4 * u * (1 - u); p.hr = 0.12 * Math.sin(u * 6); } p.sink = Math.max(p.sink, 15 * (hold(k, -20, -4, -2, 0) + hold(k, F, F + 1, F + 12, F + 40))); p.hits.push([T0 + 0.45 * L + 1, p.x, 3.4], [T0 + 0.45 * L + F - 1, p.x, 4.4]); }   // พุ่งขึ้นจากน้ำ
    }
    return p;
  },
  paint(c, t, sd, p, z) {
    const up = 1 - clamp(p.sink / 15); if (up > 0.1 && !p.fly) rings(c, p.x, 1, 21, 5, t, sd * 0.137, 0.5 * up);
    c.save(); c.translate(p.x, 0); if (p.fly) dunk(c, 1, 40, () => { c.save(); c.translate(-1, 9 - p.up); c.rotate(p.hr); paintFrog(c, z, { fly: true, gy: p.up > 20 ? 0.2 : -0.3 }); c.restore(); }, 0.35); else paintPeek(c, z, p); c.restore();
    fizz(c, p.x, 1, t, (1 - up) * 0.9); splash(c, p.hits, t);
  },
};

// ── กบบนใบบัว: หายใจ กะพริบตา ร้อง แลบลิ้นจับแมลง กระโดดอยู่กับที่ และกระโดดลงน้ำแล้วกลับขึ้นใบบัว ──
const FL = 380;
const frog = {
  plan(t, sd, room) {
    if (!t) return { x: 0, v: 0, dip: 0, br: 0, y: 0, hits: [] };
    const T = t + sd * 37, n = Math.floor(T / FL), k = T - n * FL, t0 = t - k, h = H(n, sd + 2), p = { x: 0, v: 0, y: 0, dip: 0, br: Math.sin(t * 0.085), shut: blink(t, sd), hits: [], gx: 0, gy: 0, smile: H(n, sd + 6) > 0.5 };
    const g = hold(k, 40, 52, 84, 96) - hold(k, 104, 116, 150, 162); p.gx = 0.75 * g; p.hx = 0.5 * g; p.hr = 0.03 * g;
    const side0 = H(n, sd + 4) > 0.5 ? 1 : -1, sd2 = room[(side0 + 1) / 2] > 34 ? side0 : room[(1 - side0) / 2] > 34 ? -side0 : 0;
    const jump = (a, F, h0, x0, x1, y1 = 0) => { const u = (k - a) / F; p.squat = Math.max(p.squat || 0, hold(k, a - 16, a - 4, a - 3, a)); if (u > 0 && u < 1) { p.fly = true; p.x = x0 + (x1 - x0) * u; p.up = h0 * 4 * u * (1 - u) - y1 * u; p.hr = 0.05 * Math.sign(x1 - x0); } };
    const land = (a) => { p.squat = Math.max(p.squat || 0, 0.9 * hold(k, a, a + 3, a + 6, a + 18)); p.dip += 3.2 * hold(k, a, a + 4, a + 5, a + 16) - 1.3 * hold(k, a + 14, a + 22, a + 24, a + 38); };
    if (h < 0.26) { for (const a of [190, 226, 262]) p.sac = Math.max(p.sac || 0, pulse(k, a, 34)); p.smile ||= p.sac > 0.05; if (p.sac > 0.05) { p.gx = p.hx = 0; p.hy = -0.6 * p.sac; } }   // อ๊บ ๆ
    else if (h < 0.52) {   // แมลงบินมา แลบลิ้นงับ
      const a = 268, fly = (k) => { const R = 1 - 0.75 * clamp((k - 170) / (a - 170)); return [(27 + 14 * R * Math.sin(k * 0.05)) * side0 + 3 * R * Math.sin(k * 0.13), -27 - 12 * R * Math.sin(k * 0.071) + 1.6 * Math.sin(k * 0.31) - 30 * (1 - clamp((k - 170) / 30))]; }; if (k > 170 && k < a + 9) { p.bug = fly(k); p.gx = clamp(p.bug[0] * 0.05, -0.9, 0.9); p.gy = -0.5; p.hr = 0.003 * p.bug[0]; p.hx = p.bug[0] * 0.03; }
      p.tongue = hold(k, a, a + 5, a + 7, a + 13); if (k > a + 5) { p.bug = k < a + 13 ? p.bug : null; } p.smile = k < a - 2 || k > a + 13; p.open = 1 + 0.35 * p.tongue; if (k > a + 13 && k < a + 60) { p.shut = true; p.sac = 0.35 * pulse(k, a + 18, 22); }
      if (k >= a && k < a + 13) p.aim = fly(a + 2);
    } else if (h < 0.74 || !sd2) { jump(210, 34, 20, 0, 0); land(244); p.hits.push([t0 + 246, -20, 1.3, 3], [t0 + 246, 20, 1.3, 3]); }   // กระโดดดึ๋งบนใบบัว
    else {   // กระโดดลงน้ำ โผล่หัว แล้วกระโดดกลับ
      const X = 49 * sd2; jump(60, 40, 26, 0, X, 5); p.dip += 2.4 * hold(k, 56, 60, 62, 76) - 1 * hold(k, 74, 82, 84, 100);
      if (k >= 100 && k < 300) { p.away = true; p.x = X; p.sink = k < 200 ? 21 * (1 - ease(clamp((k - 128) / 30))) : 21 * hold(k, 272, 290, 300, 301); p.gx = -0.6 * sd2 * hold(k, 176, 186, 214, 224); p.puff = pulse(k, 226, 34); p.y = Math.sin(t * 0.05) * 0.8; }
      jump(300, 42, 30, X, 0, -5); if (p.fly && k > 300) p.up -= 5; land(342); p.hits.push([t0 + 99, X, 4.4, 5], [t0 + 134, X, 1.4, 5], [t0 + 301, X, 3.4, 5], [t0 + 344, -18, 1.2, 3], [t0 + 344, 18, 1.2, 3]);
    }
    return p;
  },
  paint(c, t, sd, p, z) {
    rings(c, 0, 1.5, 32, 9, t, sd * 0.137, 0.5);
    c.save(); c.translate(0, p.dip + Math.sin(t * 0.035 + sd) * 0.5); c.rotate(0.006 * Math.sin(t * 0.03 + sd)); show(c, z, 'frogP', FROG.pad);
    if (!p.fly && !p.away) { c.save(); c.translate(...FROG.shade.at); show(c, z, 'frogS', FROG.shade); c.restore(); c.save(); c.translate(0, 0); paintFrog(c, z, p); c.restore(); } c.restore();
    if (p.away) { rings(c, p.x, 6, 18, 4.4, t, sd * 0.2, 0.5 * (1 - clamp(p.sink / 15))); c.save(); c.translate(p.x, 5); c.scale(0.94, 0.94); paintPeek(c, z, { br: p.br, ...p, y: p.y }); c.restore(); fizz(c, p.x, 6, t, clamp(p.sink / 15) * 0.9); }
    else if (p.fly) { c.save(); c.translate(p.x, 0); const it = () => { c.save(); c.translate(0, -p.up); c.rotate(p.hr || 0); paintFrog(c, z, { ...p, gx: 0, sac: 0, squat: 0 }); c.restore(); }; if (Math.abs(p.x) > 34) dunk(c, 5, 40, it, 0.35); else it(); c.restore(); }
    if (p.bug) { const [x, y] = p.aim && p.tongue ? p.aim : p.bug, f = 1.6 * Math.abs(Math.sin(t * 0.9)); for (const d of [-1, 1]) E(c, x + d * 1.5, y - 1, 1.6, 0.5 + f, 'rgba(236,248,255,.85)', d * 0.6); E(c, x, y, 1.3, 1, '#4A3A5A'); }
    if (p.tongue > 0.02 && p.aim) { const x0 = 1.2 + (p.hx || 0), y0 = -22.6, x = x0 + (p.aim[0] - x0) * p.tongue, y = y0 + (p.aim[1] - y0) * p.tongue; c.lineCap = 'round'; c.strokeStyle = '#F2707E'; c.lineWidth = 2.1; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + 2, x, y); c.stroke(); E(c, x, y, 1.9, 1.7, '#FF9AA0'); }
    splash(c, p.hits, t);
  },
};

// ════ ส่งเข้าเมือง ════
/** ชนิดสัตว์ [ตัวเดิน/วาด, กรอบภาพท่านิ่ง (หน้าจัดเมือง), กรอบตอนขยับ (จากตัว), ว่ายไกลสุดข้างละ, ครึ่งตัว] */
const kind = (o, box, room, roam, half) => ({ box, K: 1, critter: true, ...o, area: room, roam, half });
export const CRITTERS = {
  duck: kind(duckOf(chick, 0.28), [-26, -38, 48, 44], [-44, -46, 88, 62], 70, 24),
  'duck-family': kind(family, [-42, -34, 98, 44], [-92, -44, 184, 62], 78, 52),
  goldfish: kind(goldfish, [-20, -18, 46, 32], [-46, -54, 92, 74], 56, 22),
  turtle: kind(turtle, [-24, -22, 50, 32], [-46, -34, 92, 52], 60, 26),
  'frog-peek': kind(peek, [-22, -20, 44, 26], [-42, -76, 84, 92], 46, 24),
  frog: { ...kind(frog, [-31, -40, 62, 54], [-84, -76, 168, 96], 66, 32), fixed: true },   // ใบบัวอยู่กับที่
};
/** เป็ดขาวที่ว่ายเล่นเองทั้งแม่น้ำ (ไม่ใช่ของวาง) — บ้านกับช่วงว่ายอยู่ใน plan/decor.js */
export const SNOW_DUCK = kind(duckOf(SWAN, 0.26), [-26, -38, 48, 44], [-46, -48, 92, 64], 205, 26);
const kindOf = (id) => CRITTERS[id] || SNOW_DUCK;
/** วาดตัวหนึ่ง (c อยู่ที่จุดที่วาง) · room = [ว่ายไปซ้ายได้, ขวาได้] หน่วยของตัวมันเอง */
export function paintCritter(c, id, wx, t, room) { const A = kindOf(id), sd = seedOf(wx), p = A.plan(t, sd, room); c.lineCap = c.lineJoin = 'round'; A.paint(c, t, sd, p, fine(c)); }
export const critterAt = (id, wx, t, room) => kindOf(id).plan(t, seedOf(wx), room);
