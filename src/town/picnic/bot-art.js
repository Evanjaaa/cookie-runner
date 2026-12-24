// src/town/picnic/bot-art.js
// ─────────────────────────────────────────────────────────────
// น้องหุ่นยนต์แมวประจำลานปิกนิก — เฉพาะการวาด (ผู้ใช้ 24 ธ.ค. 2026 · แบบใหม่: หัวครีมหูชมพู ดอกไม้ขาว หูฟังทอง ผ้าพันคอลายตาราง
//   ท้องลายหมากรุกเขียว ก้นทอง ขาปล้องสั้น รองเท้าบูตเขียว · ไม่มีช่องเก็บของ · ถาดครีมขอบทองประจำตัว)
//   แขนสองท่อนยืดได้ (ข้อศอกทอง) สองข้างพร้อมกัน · หดตัว = ขาหดเข้าตัว + ตัวมุดลงถ้วยลายหมากรุก + หัวลงมาชิดไหล่
// พิกัดในตัว: 0,0 = กลางระหว่างเท้าบนพื้น · ขึ้นบน = ติดลบ · สูง 114 (สูงกว่าน้องแมวนิดหน่อย)
// หัว ลำตัว ถ้วยก้น รองเท้า เป็นภาพอบ (หันได้ 13 ระดับ ไม่ใช้การกลับซ้ายขวา ดอกไม้จึงอยู่หูเดิมเสมอ) · หน้า แขน มือ ขา ถาด วาดสด
// ─────────────────────────────────────────────────────────────
import { G, P, E, inside, TAU } from '../cafe/parts.js';
import { bake, put, scaleOf } from './bake.js';
import { drawDish } from './food.js';

export const BH = 114, K = 0.0516;                         // หน่วยเมืองต่อพิกเซลแผ่นแบบ (ขยายสามเท่า)
export const SOCK = { x: 19.6, y: -58.4 };                 // หัวไหล่ตอนหันตรง
export const TRAY = { belly: 28, short: 36, long: 57, ry: 4.7 };   // ครึ่งความกว้างถาด: ถือที่พุง / ชูเหนือหัว / ถาดยาว
export const STRIDE = 84;                                  // ระยะต่อหนึ่งรอบก้าว (ซ้าย+ขวา)
const FACE_Y = -84.8, NECK_Y = -65, RIM = -29;             // กลางหน้า · คอ · ปากถ้วยลายหมากรุก
const INK = '#5A2E16', PK = ['#FCA4AF', '#F78D9C', '#DD6F82'], GD = ['#FFF3B8', '#F9D66E', '#E3AD42', '#B97F27'], GR = ['#D3E7A6', '#ACCF79', '#86AF58', '#688F43'];
const mix = (a, b, u) => a + (b - a) * u, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** หดลง d หน่วย (ลบ = ยืด) → ขา / ไหล่ (หัวลงเต็ม d) */
const sink = (d = 0) => (d > 0 ? { leg: d * 0.38, body: d * 0.79 } : { leg: d * 0.45, body: d * 0.45 });

// ── หัว (0,0 = กลางหน้า) f −1..1 = หันซ้าย..ขวา ─────────────────────
const DOME = 'M-518 -172 C-440 -300 -270 -396 -95 -403 Q0 -409 95 -403 C270 -396 440 -300 518 -172 C572 -90 588 -20 584 48 C576 200 468 366 0 366 C-468 366 -576 200 -584 48 C-588 -20 -572 -90 -518 -172Z';
const EAR = 'M534 -110 C536 -280 512 -436 434 -512 C400 -550 354 -564 302 -548 C220 -522 142 -458 88 -380 L88 -240 L430 -60Z', EAR_IN = 'M212 -378 C258 -430 302 -466 338 -466 C378 -464 402 -390 416 -282 C362 -330 292 -366 212 -378Z';
function flower(c, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const [a, b, r, l] of [[-146, 62, -0.24, 66], [-104, 116, -1, 58]]) { c.save(); c.translate(a, b); c.rotate(r); P(c, `M${l} 0 C${l * 0.4} -40 ${-l * 0.7} -34 ${-l} 4 C${-l * 0.5} 36 ${l * 0.5} 34 ${l} 0Z`, G(c, 0, -34, 0, 34, '#A9D07A', '#6FA049')); P(c, `M${l * 0.8} 0 Q0 -6 ${-l * 0.7} 3`, null, 'rgba(236,250,206,.7)', 6); c.restore(); }
  const pt = new Path2D(); for (let i = 0; i < 5; i++) { const g = (i / 5) * TAU - 1.7, u = Math.cos(g) * 72, v = Math.sin(g) * 72; pt.moveTo(u + 61, v); pt.arc(u, v, 61, 0, TAU); }
  c.save(); c.translate(-7, 13); P(c, pt, 'rgba(150,84,60,.26)'); c.restore();
  P(c, pt, '#EBD3AE'); inside(c, pt, () => { c.save(); c.translate(5, -8); P(c, pt, G(c, -90, 90, 80, -90, '#FFF3DC', '#FFFFFB')); c.restore(); });
  for (let i = 0; i < 5; i++) { const g = ((i + 0.5) / 5) * TAU - 1.7; P(c, `M${Math.cos(g) * 46} ${Math.sin(g) * 46} L${Math.cos(g) * 78} ${Math.sin(g) * 78}`, null, 'rgba(214,176,124,.62)', 7); }
  for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU; E(c, Math.cos(g) * 27, Math.sin(g) * 27, 13, 13, '#F2B43E'); } E(c, 0, 0, 27, 27, G(c, -20, 24, 18, -24, '#F7C24C', '#FFE48A'));
  c.restore();
}
function phone(c, s, f) {   // หูฟังทอง · ฝั่งใกล้เห็นเต็มวง ฝั่งไกลเหลือแต่ขอบ
  const e = clamp(0.5 - s * f * 0.42, 0.08, 0.92), a = clamp((e - 0.08) / 0.42, 0, 1), b = clamp((e - 0.5) / 0.42, 0, 1), x = s * (575 - 15 * a - 68 * b), rx = 26 + 36 * a + 38 * b, ry = 100 + 28 * a + 4 * b, y = 46;
  E(c, x - s * (10 + 12 * b), y + 5, rx + 8, ry + 6, 'rgba(150,92,40,.3)');
  E(c, x, y, rx, ry, s > 0 ? G(c, x - rx, y - ry * 0.7, x + rx, y + ry, GD[0], GD[1], GD[2]) : G(c, x - rx, 0, x + rx, 0, GD[2], GD[1], GD[0], GD[1]));
  E(c, x, y + ry * 0.72, rx * 0.62, ry * 0.2, 'rgba(180,116,36,.24)');
  if (e > 0.2) {
    const bx = x + s * (38 * a - 14 * b), bw = 34 * a + 14 * b, bh = 98 * a - 12 * b;
    E(c, bx - s * 4, y + 2, bw + 7, bh + 8, 'rgba(176,112,34,.72)'); E(c, bx, y, bw, bh, G(c, bx - bw, y + bh, bx + bw, y - bh, GD[2], GD[1], GD[0])); E(c, bx + bw * 0.12, y - bh * 0.42, bw * 0.4, bh * 0.26, 'rgba(255,255,240,.85)', s * 0.12);
  }
}
function headArt(c, f) {
  c.save(); c.scale(K, K); c.lineCap = c.lineJoin = 'round';
  const far = f > 0.3 ? 1 : f < -0.3 ? -1 : 0, es = -f * 26;
  // หู
  for (const s of [-1, 1]) {
    c.save(); c.translate(es, 0); c.scale(s * (s === far ? 0.94 : 1), 1);
    const p = P(c, EAR, s > 0 ? G(c, 130, -430, 520, -200, '#FFC9CE', '#FBAAB5', '#EF8E9D') : G(c, 90, -430, 540, -200, '#FDB4BE', '#F799A6', '#E08091'));
    inside(c, p, () => { P(c, EAR_IN, G(c, 0, -470, 0, -290, s > 0 ? '#FFFBEC' : '#FFF6E0', '#FBE0C0')); P(c, EAR_IN, null, 'rgba(224,112,130,.42)', 9); P(c, 'M330 -545 C400 -540 452 -486 480 -410', null, s > 0 ? 'rgba(255,255,255,.62)' : 'rgba(255,255,255,.24)', 13); });
    c.restore();
  }
  if (far) phone(c, far, f);
  // หมวกครีม
  const d = P(c, DOME, G(c, -584, 0, 584, 0, '#EACB97', '#FFF1D0', '#FFF9E6', '#FFF6DD', '#F5DDB0'));
  inside(c, d, () => {
    c.fillStyle = G(c, 0, -410, 0, -250, 'rgba(255,255,250,.9)', 'rgba(255,255,250,0)'); c.fillRect(-600, -420, 1200, 190);
    P(c, 'M-620 96 C-540 262 -330 322 0 322 C330 322 540 262 620 96 L620 420 L-620 420Z', G(c, 0, 210, 0, 366, 'rgba(226,180,116,.2)', 'rgba(210,156,92,.62)'));
    P(c, 'M470 -196 C530 -110 552 -40 552 40', null, 'rgba(255,255,255,.85)', 20); P(c, 'M150 -374 C250 -356 330 -318 392 -268', null, 'rgba(255,255,255,.9)', 17);
  });
  // กรอบหน้า: ร่องนุ่มรอบแผ่นหน้า (ไม่ใช่เส้นตัด)
  const w = 445 * (1 - 0.124 * Math.abs(f)), px = 126 * f, plate = (k, m) => `M${px - w * k} 10 C${px - w * k} ${-165 * m} ${px - w * 0.68 * k} ${-256 * m} ${px} ${-256 * m} C${px + w * 0.68 * k} ${-256 * m} ${px + w * k} ${-165 * m} ${px + w * k} 10 C${px + w * k} ${170 * m} ${px + w * 0.68 * k} ${254 * m} ${px} ${254 * m} C${px - w * 0.68 * k} ${254 * m} ${px - w * k} ${170 * m} ${px - w * k} 10Z`;
  P(c, plate(1.02, 1.03), G(c, 0, -262, 0, 262, '#C79660', '#DDB27A', '#F6E0B4', '#FFFDF0')); P(c, plate(0.985, 0.975), G(c, px - 300, -240, px + 320, 250, '#FFF3D6', '#FFFBEC', '#FFFDF4', '#FDF0D2'));
  c.save(); c.clip(new Path2D(plate(0.985, 0.975))); P(c, `M${px - 470} -40 C${px - 420} -210 ${px - 250} -236 ${px} -236 C${px + 250} -236 ${px + 420} -210 ${px + 470} -40 L${px + 470} -300 L${px - 470} -300Z`, 'rgba(222,178,120,.3)'); P(c, `M${px + 170} -206 C${px + 268} -190 ${px + 336} -152 ${px + 368} -96`, null, 'rgba(255,255,255,.95)', 15); c.restore();
  for (const s of [-1, 1]) if (s !== far) phone(c, s, f);
  flower(c, -300 + 92 * f, -298 + Math.abs(f) * 14, 1);
  c.restore();
}

// ── ลำตัว (พิกัดแผ่นแบบ พื้น = 1320) ───────────────────────────────
const WY = [[30, 180], [70, 214], [130, 282], [200, 332], [270, 370], [350, 404], [420, 430], [500, 455], [600, 479], [700, 488], [780, 484], [900, 470]];
const wAt = (y) => { for (let i = 1; i < WY.length; i++) if (y <= WY[i][0]) { const [a, p] = WY[i - 1], [b, q] = WY[i]; return mix(p, q, (y - a) / (b - a)); } return 470; };
const BODY = 'M-200 60 C-286 126 -366 256 -428 416 C-466 524 -492 636 -488 704 L-470 900 L470 900 L488 704 C492 636 466 524 428 416 C366 256 286 126 200 60 Q0 10 -200 60Z';
const TURN = 0.3;                                          // หันเต็มที่ ลายบนตัวหมุนไปกี่เรเดียน
/** เส้นแวงบนตัวที่มุม g จากบนลงล่าง */
function meridian(g, f, y0 = 60, y1 = 860) { const o = []; for (let i = 0; i <= 14; i++) { const y = mix(y0, y1, i / 14), a = clamp(g * (0.8 + 0.2 * clamp((y - 150) / 600, 0, 1)) + f * TURN, -1.5, 1.5); o.push([Math.sin(a) * wAt(y), y]); } return o; }
const pathOf = (q) => 'M' + q.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
function gingham(c, p, cx, cy, rot, base = PK) {   // ผ้าลายตาราง
  P(c, p, G(c, cx - 90, cy + 70, cx + 90, cy - 80, base[2], base[1], base[0]));
  inside(c, p, () => { c.save(); c.translate(cx, cy); c.rotate(rot); for (let i = -5; i <= 5; i++) { c.fillStyle = 'rgba(255,247,234,.54)'; c.fillRect(i * 74 - 18, -340, 36, 680); c.fillRect(-340, i * 74 - 18, 680, 36); } c.restore(); });
}
function torsoArt(c, f) {
  c.save(); c.scale(K, K); c.translate(0, -1320); c.lineCap = c.lineJoin = 'round';
  const b = P(c, BODY, G(c, -488, 0, 488, 0, '#EBCB95', '#FFF0CD', '#FFFAE8', '#FFF3D6', '#F3D8A6'));
  inside(c, b, () => {
    const l = meridian(-0.888, f), r = meridian(0.888, f);
    P(c, pathOf(l) + 'L-560 860L-560 40Z', G(c, -488, 0, -250 + f * 100, 0, '#DE7F90', '#F598A5', '#FDB0BA')); P(c, pathOf(r) + 'L560 860L560 40Z', G(c, 260 + f * 100, 0, 488, 0, '#FFC3CA', '#FCAAB5', '#EC8C9B'));
    P(c, pathOf(l), null, 'rgba(206,120,110,.4)', 7); P(c, pathOf(r), null, 'rgba(206,120,110,.34)', 7); P(c, pathOf(l.map(([x, y]) => [x + 9, y])), null, 'rgba(255,255,250,.75)', 6);
    // อุ้งเท้าที่พุง
    c.save(); c.translate(Math.sin(f * TURN) * 488, 640); c.scale(Math.cos(f * TURN), 1); for (const k of [0, 1]) { const col = k ? '#FBA0AC' : '#DE7B8A', o = k ? 0 : 5; c.save(); c.translate(-o * 0.4, o * 0.6); P(c, 'M0 -50 C48 -50 84 -12 78 26 C72 60 32 62 0 62 C-32 62 -72 60 -78 26 C-84 -12 -48 -50 0 -50Z', col); for (const [u, v, a] of [[-88, -78, -0.34], [-30, -118, -0.1], [30, -118, 0.1], [88, -78, 0.34]]) E(c, u, v, 24, 31, col, a); c.restore(); } E(c, 22, -22, 24, 12, 'rgba(255,255,255,.4)', 0.2); c.restore();
    // แสงเงาในเนื้อ
    c.fillStyle = G(c, -488, 0, 488, 0, [0, 'rgba(170,96,70,.24)'], [0.2, 'rgba(170,96,70,0)'], [0.86, 'rgba(255,255,240,0)'], [1, 'rgba(255,255,240,.2)']); c.fillRect(-500, 0, 1000, 900);
    c.fillStyle = G(c, 0, 90, 0, 250, 'rgba(176,104,60,.34)', 'rgba(176,104,60,0)'); c.fillRect(-500, 0, 1000, 260); P(c, 'M352 292 C398 392 428 500 436 610', null, 'rgba(255,255,255,.72)', 17);
  });
  // ผ้าพันคอ: ผ้าด้านหลังคอ → คอทอง → ผ้าโอบสองข้าง → ปม (ปมเลื่อนตามการหัน)
  const k = 8 + f * 92, y = 152;
  E(c, 0, 74, 212, 52, G(c, 0, 30, 0, 126, '#B9566B', '#E27C8D')); c.fillStyle = G(c, -100 + f * 24, 0, 100 + f * 24, 0, GD[3], GD[2], GD[1], GD[0], GD[2]); c.beginPath(); c.roundRect(-98 + f * 24, -78, 196, 196, 40); c.fill(); c.fillStyle = G(c, 0, 0, 0, 96, 'rgba(120,70,16,.5)', 'rgba(120,70,16,0)'); c.fillRect(-98 + f * 24, -78, 196, 176);
  for (const s of [-1, 1]) {   // ชาย
    const t = new Path2D(`M${k + s * 20} ${y - 6} C${k + s * 92} ${y - 8} ${k + s * 186} ${y + 76} ${k + s * 190} ${y + 176} C${k + s * 184} ${y + 188} ${k + s * 118} ${y + 190} ${k + s * 84} ${y + 168} C${k + s * 50} ${y + 138} ${k + s * 24} ${y + 74} ${k + s * 20} ${y - 6}Z`);
    c.save(); c.translate(-6, 14); P(c, t, 'rgba(170,96,60,.28)'); c.restore(); gingham(c, t, k + s * 110, y + 90, s * 0.62); inside(c, t, () => { P(c, `M${k + s * 16} ${y - 10} Q${k + s * 60} ${y + 40} ${k + s * 78} ${y + 92}`, null, 'rgba(206,86,108,.42)', 17); if (s > 0) P(c, `M${k + s * 96} ${y + 18} Q${k + s * 162} ${y + 74} ${k + s * 172} ${y + 150}`, null, 'rgba(255,255,255,.55)', 10); });
  }
  for (const s of [-1, 1]) {   // ผ้าโอบคอ
    const x1 = s * 262, w = new Path2D(`M${s * 206} 34 C${s * 250} 52 ${x1} 96 ${x1 - s * 4} 122 C${s * 190} 172 ${k + s * 110} 184 ${k + s * 30} ${y + 26} L${k + s * 34} ${y - 44} C${s * 110} 92 ${s * 160} 66 ${s * 206} 34Z`);
    c.save(); c.translate(0, 13); P(c, w, 'rgba(170,96,60,.3)'); c.restore(); gingham(c, w, s * 150, 104, s * -0.36); inside(c, w, () => { P(c, `M${s * 244} 92 Q${s * 140} 142 ${k + s * 40} ${y + 6}`, null, 'rgba(206,86,108,.34)', 10); c.fillStyle = G(c, 0, 30, 0, 130, 'rgba(150,60,80,.4)', 'rgba(150,60,80,0)'); c.fillRect(-300, 20, 600, 120); });
  }
  const n = new Path2D(); n.roundRect(k - 56, y - 54, 112, 110, 38); c.save(); c.translate(-3, 9); P(c, n, 'rgba(170,70,70,.36)'); c.restore(); gingham(c, n, k, y, 0.04, ['#FFB5BE', '#FA99A7', '#E67A8C']); inside(c, n, () => P(c, `M${k - 18} ${y - 42} Q${k + 30} ${y - 44} ${k + 42} ${y - 10}`, null, 'rgba(255,255,255,.7)', 10));
  c.restore();
}
/** ปากถ้วยด้านใน (เห็นตอนตัวมุดลง) */
function cupBack(c) { c.save(); c.scale(K, K); c.translate(0, -1320); E(c, 0, 706, 486, 64, G(c, 0, 640, 0, 770, '#A87642', '#D8B074')); c.restore(); }
const RIMD = 'M-487 694 C-330 786 330 786 487 694', LOWER = 'C494 796 404 886 284 922 C186 950 92 960 0 960 C-92 960 -186 950 -284 922 C-404 886 -494 796 -487 694Z';
function cupArt(c, f) {
  c.save(); c.scale(K, K); c.translate(0, -1320); c.lineCap = c.lineJoin = 'round';
  const b = P(c, RIMD + LOWER, G(c, -487, 0, 487, 0, GD[3], GD[2], GD[1], GD[0], GD[1], GD[2]));
  inside(c, b, () => {
    const R = 489, yT = (a) => 694 + 70 * Math.cos(a), hh = (a) => 116 * (0.5 + 0.5 * Math.cos(a)), W = 0.2, at = (a, v) => [Math.sin(a) * R, yT(a) + hh(a) * v], arc = (v) => { const o = []; for (let i = 0; i <= 24; i++) o.push(at(-1.56 + (i / 24) * 3.12, v)); return o; };
    P(c, pathOf([...arc(0), ...arc(1).reverse()]) + 'Z', G(c, -489, 0, 489, 0, '#E8CB98', '#FFF3D6', '#FFFCEE', '#F6E0B6'));   // แถบครีม
    for (let i = -11; i <= 11; i++) for (const r of [0, 1]) if (((i + r) & 1) === 0) {
      const a = clamp((i - 0.5) * W + f * TURN, -1.56, 1.56), z = clamp((i + 0.5) * W + f * TURN, -1.56, 1.56); if (z - a < 0.02) continue; const m = (a + z) / 2, v = r / 2, u = v + 0.5;
      P(c, pathOf([at(a, v), at(m, v), at(z, v), at(z, u), at(m, u), at(a, u)]) + 'Z', G(c, -489, 0, 489, 0, '#79A351', '#9CC46D', '#B4D688', '#8EB761'));
    }
    P(c, pathOf(arc(1.03)), null, 'rgba(150,92,30,.5)', 8); P(c, pathOf(arc(1.13)), null, 'rgba(255,250,206,.85)', 9);
    c.fillStyle = G(c, 0, 880, 0, 962, 'rgba(160,96,24,0)', 'rgba(160,96,24,.42)'); c.fillRect(-500, 870, 1000, 100); c.fillStyle = G(c, -489, 0, 489, 0, [0, 'rgba(120,80,30,.26)'], [0.22, 'rgba(120,80,30,0)'], [1, 'rgba(120,80,30,0)']); c.fillRect(-500, 660, 1000, 320); P(c, 'M420 838 C392 868 340 892 280 908', null, 'rgba(255,255,236,.6)', 13);
  });
  P(c, RIMD, null, 'rgba(255,253,236,.9)', 8);
  c.restore();
}

// ── ขา + รองเท้า ─────────────────────────────────────────────────
function bootArt(c) {   // ปลายเท้าชี้ขวา · 0,0 = ข้อเท้าตรงพื้น
  c.save(); c.scale(K, K); c.translate(41, 28); c.lineCap = c.lineJoin = 'round';
  P(c, 'M-172 -92 C-80 -58 60 -58 170 -84 L171 -56 C168 -36 132 -28 92 -28 L-100 -28 C-150 -28 -174 -34 -173 -60Z', G(c, 0, -92, 0, -28, '#FFF9E6', '#FBE9C4', '#DDBE88'));
  const u = P(c, 'M-172 -88 C-174 -142 -152 -194 -118 -218 C-98 -200 -50 -190 -8 -202 C12 -218 42 -226 74 -221 C134 -210 170 -144 171 -82 C60 -54 -80 -56 -172 -88Z', G(c, -100, -60, 90, -226, GR[3], GR[2], GR[1], GR[0]));
  inside(c, u, () => { P(c, 'M-180 -104 C-80 -74 60 -74 180 -100 L180 -40 L-180 -40Z', 'rgba(70,100,40,.26)'); E(c, 76, -176, 46, 20, 'rgba(255,255,240,.72)', 0.36); P(c, 'M-114 -206 C-96 -188 -50 -178 -8 -190', null, 'rgba(72,102,42,.42)', 12); });
  E(c, -116, -136, 25, 26, 'rgba(90,70,20,.5)'); E(c, -115, -139, 22, 22, G(c, -130, -120, -100, -160, GD[2], GD[1], GD[0])); E(c, -109, -147, 7, 6, 'rgba(255,255,255,.9)');
  c.restore();
}
/** ข้อต่อทองกลม มีวงใน */
function joint(c, x, y, r) {
  E(c, x - 0.25, y + 0.7, r + 0.35, r + 0.3, 'rgba(140,84,24,.42)'); E(c, x, y, r, r, G(c, x - r * 0.7, y + r * 0.8, x + r * 0.7, y - r * 0.8, GD[3], GD[2], GD[1], GD[0]));
  c.beginPath(); c.arc(x, y, r * 0.56, 0, TAU); c.strokeStyle = 'rgba(166,104,26,.72)'; c.lineWidth = r * 0.17; c.stroke(); E(c, x, y, r * 0.47, r * 0.47, G(c, x - r * 0.4, y + r * 0.4, x + r * 0.4, y - r * 0.4, GD[1], GD[0])); E(c, x + r * 0.3, y - r * 0.56, r * 0.26, r * 0.15, 'rgba(255,255,250,.95)', 0.6);
}
/** เท้าสองข้างตอนนี้ [ซ้าย, ขวา] = { x, y, rot, sx } · เดิน = วางเท้าติดพื้นจริงแล้วถีบลอยตามระยะทาง */
function feet(b) {
  const w = clamp((b.moving || 0) * 1.7, 0, 1), dir = (b.dir || b.f || 1) < 0 ? -1 : 1, ST = 0.33, A = STRIDE * ST / 2, ph = (((b.spin || 0) * dir) / STRIDE % 1 + 1) % 1, squat = clamp((b.drop || 0) / 34, 0, 1);
  return { w, ph, dir, L: [-1, 1].map((s) => {
    const u = (ph + (s > 0 ? 0.5 : 0)) % 1; let x, y = 0, r = 0;
    if (u < ST) { x = A - (u / ST) * 2 * A; r = -0.16 * clamp(1 - u / 0.07, 0, 1); } else { const v = (u - ST) / (1 - ST), e = v * v * (3 - 2 * v); x = -A + e * 2 * A; y = -8.4 * Math.sin(Math.PI * Math.pow(v, 0.8)); r = 0.62 * Math.sin(Math.PI * clamp(v * 1.5, 0, 1)) - 0.2 * clamp((v - 0.7) / 0.3, 0, 1); }
    const sx = mix(s, dir, w), k = Math.sign(sx || s) * Math.max(0.66, Math.abs(sx));
    return { s, x: mix(s * (12.6 + squat * 3.2), dir * x + s * 2.2, w), y: y * w, rot: r * dir * w, sx: k };
  }) };
}
function legs(c, F, leg, k, front) {
  for (const q of F.L) {
    const hx = q.s * mix(12, 5, F.w), hy = -21 + leg, ax = q.x, ay = q.y - 9.6;
    if (!front) {
      tube(c, hx, hy, ax, ay + 1, 7.6);
      const d = Math.hypot(ax - hx, ay - hy) || 1, m = clamp(6.4 / d, 0, 0.62), kx = mix(hx, ax, m), ky = mix(hy, ay, m); if (leg < 9) { ring(c, kx, ky, Math.atan2(ay - hy, ax - hx), 7.8, 2.1); joint(c, kx + q.s * mix(2.1, 0, F.w), ky, 3.1); }
    } else { c.save(); c.translate(ax, q.y); c.rotate(q.rot); c.scale(q.sx, 1); put(c, bake('pk:boot', [-9, -12, 22, 13.4], k, bootArt)); c.restore(); }
  }
}

// ── หน้า ────────────────────────────────────────────────────────
/** m: { eyes, mouth, open, brow, look, lookY, blink, blush } · พิกัดแผ่นแบบ กลางหน้า 0,0 */
function face(c, m, f) {
  c.save(); c.translate(f * 10 + 0.4, 0); c.scale(K, K); c.lineCap = c.lineJoin = 'round';
  const lx = (m.look || 0) * 22, ly = (m.lookY || 0) * 20, gap = 206 * (1 - 0.15 * Math.abs(f));
  for (const s of [-1, 1]) {
    const thin = s * f > 0 ? 1 - 0.12 * Math.abs(f) : 1;
    c.save(); c.translate(s * gap + lx, -38 + ly); c.scale(thin, 1);
    const e = m.eyes === 'wink' ? (s > 0 ? 'happy' : 'open') : m.eyes;
    if (e === 'happy') P(c, 'M-60 36 C-58 -62 58 -62 60 36', null, INK, 34);
    else if (e === 'sleep') P(c, 'M-60 2 C-44 50 44 50 60 2', null, INK, 28);
    else if (e === 'half') { E(c, 0, 14, 46, 46, INK); c.fillStyle = '#FFF9E8'; c.fillRect(-60, -46, 120, 52); P(c, 'M-60 8 Q0 -14 60 8', null, INK, 25); }
    else {
      const k = m.blink ? 0.1 : 1; c.scale(1, k); E(c, 0, 0, 46, 71, G(c, 0, -70, 0, 72, '#4A2210', '#6B3A20')); c.scale(1, 1 / k);
      if (e === 'fierce') { P(c, `M${-s * 66} -34 L${s * 40} -98 L${s * 90} -110 L${-s * 70} -110Z`, '#FFFAEA'); P(c, `M${-s * 50} -30 L${s * 48} -80`, null, INK, 27); }
    }
    if (m.brow && e !== 'fierce') P(c, `M${-s * 36} ${-104 - m.brow * 16} Q0 ${-132 - m.brow * 18} ${s * 40} ${-106 - m.brow * 8}`, null, INK, 17);
    c.restore();
    if (m.blush) E(c, s * (gap + 74) * thin + lx * 0.7, 62 + ly, 48, 27, `rgba(255,136,150,${0.5 * Math.min(1, m.blush * 1.4)})`);
    const wx = s * (gap + 118) * (s * f > 0 ? 0.93 : 1) + lx * 0.5; P(c, `M${wx} 36 L${wx + s * 66} 28 M${wx} 80 L${wx + s * 56} 98`, null, 'rgba(90,46,22,.86)', 14);
  }
  c.translate(lx * 1.05, 18 + ly); const o = m.open ?? (m.mouth === 'smile' ? 0 : 1);
  if (m.mouth === 'o') { E(c, 0, 42, 38 + o * 10, 34 + o * 34, INK); E(c, 0, 48, 24 + o * 9, 20 + o * 30, G(c, 0, 0, 0, 100, '#D9606E', '#FF9CA8')); }
  else {
    if (m.mouth !== 'smile' && o > 0.05) { const p = P(c, `M-62 6 C-62 ${40 + o * 66} -34 ${52 + o * 76} 0 ${52 + o * 76} C34 ${52 + o * 76} 62 ${40 + o * 66} 62 6 Q28 22 0 -4 Q-28 22 -62 6Z`, '#E2707F'); inside(c, p, () => E(c, -4, 46 + o * 60, 58, 66, '#FF96A3')); P(c, p, null, INK, 17); }
    P(c, 'M-76 -2 Q-68 24 -36 20 Q-8 14 0 -10 Q8 14 36 20 Q68 24 76 -2', null, INK, 21);
  }
  c.restore();
}

// ── แขน มือ ถาด ─────────────────────────────────────────────────
/** ปล้องแขน/ขา · ยาวเกิน = ท่อนในเลื่อนออกมา (เล็กลงนิด มีวงแหวนทองตรงรอยต่อ) */
function tube(c, x0, y0, x1, y1, w) {
  const len = Math.hypot(x1 - x0, y1 - y0), t = clamp((len - 21) / 14, 0, 1), mx = mix(x0, x1, 0.56), my = mix(y0, y1, 0.56), w2 = w * (1 - 0.24 * t);
  const seg = (a, b, p, q, v) => { const d = `M${a} ${b} L${p} ${q}`; P(c, d, null, '#D9B27A', v); c.save(); c.translate(0.32, -0.36); P(c, d, null, '#FFF0CE', v - 1.15); c.translate(v * 0.12, -v * 0.13); P(c, d, null, 'rgba(255,255,250,.92)', v * 0.3); c.restore(); };
  c.lineCap = 'round';
  if (t > 0) { seg(mx, my, x1, y1, w2); seg(x0, y0, mx, my, w); c.save(); c.globalAlpha *= t; ring(c, mx, my, Math.atan2(y1 - y0, x1 - x0), w + 0.7, 2.3); c.restore(); } else seg(x0, y0, x1, y1, w);
}
/** วงแหวนทองรัดปล้อง ขวางแนว a */
function ring(c, x, y, a, w, h) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = G(c, 0, -w / 2, 0, w / 2, ...(Math.cos(a) >= 0 ? [GD[0], GD[1], GD[2], GD[3]] : [GD[3], GD[2], GD[1], GD[0]])); c.beginPath(); c.roundRect(-h / 2, -w / 2, h, w, h * 0.46); c.fill(); c.restore(); }
function shoulder(c, x, y, a, sil) {   // หัวไหล่เขียว โอบโคนแขน
  if (sil) { c.save(); c.clip(sil); E(c, x - 0.3, y + 1.1, 6.5, 6.1, 'rgba(120,70,40,.3)'); c.restore(); }
  c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0.5, 0, 5.9, 5.3, 0, 0, TAU); c.restore(); c.fillStyle = G(c, x - 4, y + 5, x + 4, y - 5, GR[3], GR[2], GR[1], GR[0]); c.fill(); E(c, x + 1.6, y - 3.1, 1.9, 1.05, 'rgba(255,255,244,.82)', 0.35);
}
/** แขน: ไหล่ (x0,y0) → ข้อมือ (x1,y1) · ข้อศอก = กลางทาง + (bx,by) */
function arm(c, x0, y0, x1, y1, bx, by, sil, mus = 0) {
  const ex = (x0 + x1) / 2 + bx, ey = (y0 + y1) / 2 + by, a = Math.atan2(ey - y0, ex - x0), b = Math.atan2(y1 - ey, x1 - ex), sx = x0 + Math.cos(a) * 4.1, sy = y0 + Math.sin(a) * 4.1, L = Math.hypot(x1 - ex, y1 - ey) || 1;
  c.save(); if (sil) c.clip(sil); c.translate(-0.5, 1.3); c.lineCap = c.lineJoin = 'round'; P(c, `M${sx} ${sy} L${ex} ${ey} L${x1} ${y1}`, null, 'rgba(140,86,44,.2)', 7); c.restore();
  shoulder(c, x0, y0, a, sil);
  if (mus > 0.02) { const s = Math.cos(a) < 0 ? 1 : -1, m = 4.6 * mus, qx = mix(sx, ex, 0.52) - Math.sin(a) * s * 1.6, qy = mix(sy, ey, 0.52) + Math.cos(a) * s * 1.6; for (const [o, r, col] of [[0, 0.5, '#D9B27A'], [0.3, 0, '#FFF0CE']]) { c.save(); c.translate(qx + o, qy - o); c.rotate(a); E(c, 0, 0, 5.4 + r, 2.4 + m * 0.8 + r, col); c.restore(); } E(c, qx + 0.6, qy - m * 0.55 - 1, 2.6, 1.1, 'rgba(255,255,255,.95)', a); }
  tube(c, sx, sy, ex, ey, 6.1); ring(c, x0 + Math.cos(a) * 2, y0 + Math.sin(a) * 2, a, 6.5, 2.7);
  tube(c, ex, ey, x1, y1, 5.7); if (L > 9) { const u = 1 - Math.min(0.42, 7.2 / L); ring(c, mix(ex, x1, u), mix(ey, y1, u), b, 6, 1.7); }
  joint(c, ex, ey, 4.15);
}
const MITT = new Path2D('M-3.9 -4.7 C-2.4 -5.9 .8 -6.6 3 -6.1 C5.2 -5.4 5.4 -3.2 3.7 -2.9 C2.5 -2.7 1.7 -3.1 1 -2.6 C2.8 -2 5.1 -.3 6 1.9 C6.6 4.4 3.7 6 .6 6 C-3.4 6 -6 3 -5.9 -.4 C-5.8 -2.4 -5.2 -3.7 -3.9 -4.7Z');
const PALM = new Path2D('M-5.5 .8 C-6.1 -3.2 -3.7 -6.3 -.2 -6.3 C1.6 -6.3 2.6 -5.4 2.9 -4 C4 -5.6 6.5 -5.2 6.5 -3.1 C6.5 -1 4.7 -.1 4.9 1.2 C4.6 4.5 2.3 6 -.4 6 C-3.4 6 -5.3 4 -5.5 .8Z');
/** มือนวมครีม · side −1 ซ้าย / 1 ขวา (นิ้วโป้งอยู่ฝั่งใน) · grip = กำขอบถาด/จับของ */
function hand(c, x, y, rot, side, grip = 0, r = 6.4) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(-side, 1); const li = -side;   // แสงขวาบนเสมอ
  const k = r / 6.2, m = grip ? MITT : PALM; c.scale(k, k);
  c.save(); c.translate(-0.45 * li, 0.85); P(c, m, '#CFA46C'); c.restore();
  P(c, m, G(c, -5 * li, 5.4, 5 * li, -5.4, '#EBCB95', '#FFF1D3', '#FFFDF3')); P(c, grip ? 'M1.2 -2.5 C2.2 -3 3 -2.7 3.8 -2.9' : 'M2.5 -3.4 C2.2 -2.2 2.6 -1.2 3.6 -.8', null, 'rgba(184,128,74,.75)', 0.9);
  P(c, grip ? 'M-3.7 -2.6 Q-2.6 -4.6 -.4 -5' : 'M-4 -1.4 Q-3.4 -4.2 -1.2 -4.9', null, 'rgba(255,255,255,.95)', 1.2);
  c.restore();
}
/** ถาดครีมขอบทอง: 0,0 = กลางผิวถาด · half = ครึ่งความกว้าง */
export function drawTray(c, half) {
  const ry = TRAY.ry, lip = 3.1, p = new Path2D(`M${-half} -.3 C${-half} ${ry * 1.02} ${-half * 0.6} ${ry + lip} 0 ${ry + lip} C${half * 0.6} ${ry + lip} ${half} ${ry * 1.02} ${half} -.3Z`);
  P(c, p, G(c, -half, 0, half, 0, GD[2], GD[1], GD[0], GD[1], GD[2])); c.save(); c.clip(p); c.fillStyle = G(c, 0, ry - 1, 0, ry + lip, 'rgba(160,96,24,0)', 'rgba(160,96,24,.5)'); c.fillRect(-half, 0, half * 2, ry + lip); c.restore();
  E(c, 0, -0.3, half, ry, G(c, -half, ry, half, -ry, '#F7E2B8', '#FFF5DC', '#FFFDF2')); c.beginPath(); c.ellipse(0, -0.3, half - 0.4, ry - 0.3, 0, 0.25, Math.PI - 0.25); c.strokeStyle = 'rgba(255,255,250,.95)'; c.lineWidth = 0.8; c.stroke();
  E(c, 0, 0, half * 0.86, ry * 0.68, G(c, 0, -ry * 0.7, 0, ry * 0.7, '#E6C894', '#FBEBC8')); E(c, 0, 0.42, half * 0.845, ry * 0.63, G(c, -half, 2, half, -2, '#FBEBC9', '#FFF8E4'));
}
/** ของบนถาด items [{ id, x, s, e, a }] เรียงจากหลังไปหน้า */
export function drawLoad(c, items) {
  for (const it of items) { c.save(); c.translate(it.x, (it.y || 0) + 1.6); if (it.rot) c.rotate(it.rot); c.scale(it.s, it.s); if (it.a !== undefined) c.globalAlpha *= it.a; drawDish(c, it.id, it.e || 0); c.restore(); }
}
/** หัวไหล่ตอนนี้ (พิกัดในตัว) */
export const sockAt = (b, side) => {
  const f = b.f || 0, k = sink(b.drop), x = side * SOCK.x + (side * f < 0 ? f * 3.6 : -f * 1.8), y = SOCK.y + k.body + (side * f < 0 ? Math.abs(f) * 0.9 : -Math.abs(f) * 0.7), a = b.lean || 0, o = RIM + k.leg;
  return [x * Math.cos(a) - (y - o) * Math.sin(a), o + (y - o) * Math.cos(a) + x * Math.sin(a)];
};

/**
 * วาดหุ่นทั้งตัว · c อยู่ที่กลางเท้าบนพื้นแล้ว
 * b = { f −1..1 หันซ้าย/ขวา, drop หดลงกี่หน่วย (ลบ = ยืด), lean เอียงตัวบน, tilt เอียงหัว, spin ระยะที่เดิน, moving 0..1 กำลังเดิน, dir ทิศเดิน, bob, face:{…},
 *       L/R: { x, y, rot, grip, bx, by, back, held(c, 'back'|'front') } มือสองข้าง (พิกัดในตัว · ข้อศอก = กลางแขน + bx,by) · tray: { x, y, rot, half, items, layer:'over', over(c) } }
 * part: ไม่ใส่ = ทั้งตัว · 'body' = ไม่วาดแขนหน้า (แขนไปอยู่หน้าโต๊ะ) · 'arms' = แขนหน้า + ของในมืออย่างเดียว
 */
export function drawBot(c, b, part = '') {
  const F = feet(b), bob = (b.bob || 0) + F.w * (1.9 * Math.cos(2 * TAU * (F.ph - 0.165)) - 1.5), way = F.w * 0.03 * Math.sin(TAU * F.ph);
  if (part === 'arms') { c.save(); c.translate(0, bob); limbs(c, b, false); c.restore(); return; }
  const k = scaleOf(c, 3.6), f = clamp(b.f || 0, -1, 1), q = Math.round(f * 6) / 6 || 0, s = sink(b.drop), leg = s.leg;
  const g = c.createRadialGradient(0, 0, 0.2, 0, 0, 1); g.addColorStop(0, 'rgba(44,60,30,.36)'); g.addColorStop(1, 'rgba(44,60,30,0)'); c.save(); c.scale(36, 5.4); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  legs(c, F, leg + bob, k, false);
  c.save(); c.translate(0, bob);
  limbs(c, b, true);
  c.save(); c.translate(0, leg);
  put(c, bake('pk:botc', [-27, -36, 54, 9], k, cupBack));
  // ตัวบนโผล่พ้นปากถ้วยเท่านั้น
  c.save(); c.clip(CLIP); c.translate(0, RIM); c.rotate((b.lean || 0) + way); c.translate(0, -RIM + s.body - leg); put(c, bake('pk:bott' + q, [-28, -73.5, 56, 51.5], k, (u) => torsoArt(u, q))); c.restore();
  put(c, bake('pk:botb' + q, [-27, -34, 54, 17], k, (u) => cupArt(u, q)));
  c.restore();
  // หัว
  c.save(); c.translate(0, RIM + leg); c.rotate((b.lean || 0) + way); c.translate(0, -RIM - leg);
  c.translate(0, NECK_Y + (b.drop || 0)); c.rotate((b.tilt || 0) - way * 0.6); c.translate(0, FACE_Y - NECK_Y);
  put(c, bake('pk:both' + q, [-36, -31, 72, 51], k, (u) => headArt(u, q))); face(c, b.face || {}, f);
  c.restore();
  if (b.tray?.layer === 'over') trayAt(c, b.tray);
  c.restore();
  legs(c, F, leg, k, true);
  if (part !== 'body') { c.save(); c.translate(0, bob); limbs(c, b, false, () => { if (b.tray && b.tray.layer !== 'over') trayAt(c, b.tray); }); c.restore(); }
}
const CLIP = new Path2D('M-120 -260 H120 V-33 H25.1 C17 -27.55 -17 -27.55 -25.1 -33 H-120Z');
/** แขน → (ถาดที่พุง) → มือกับของในมือ · back = แขนที่อยู่หลังตัว (แขนฝั่งไกลตอนหันข้าง) */
function limbs(c, b, back, mid) {
  const f = b.f || 0, each = (fn) => { for (const [n, s] of [['L', -1], ['R', 1]]) { const h = b[n]; if (h && (h.back ?? s * f > 0.55) === back) fn(h, s); } };
  const d = b.drop || 0, k = sink(d), sil = new Path2D(); sil.ellipse(0, FACE_Y + d, 30, 19, 0, 0, TAU); sil.moveTo(24, -36 + k.body); sil.ellipse(0, -36 + k.body, 24, 26, 0, 0, TAU); sil.rect(-25, -40 + k.leg, 50, 20);
  each((h, s) => { const q = sockAt(b, s); arm(c, q[0], q[1], h.x, h.y, h.bx ?? s * 6, h.by ?? 2, back ? null : sil, h.mus); });
  mid?.();
  each((h, s) => { h.held?.(c, 'back'); hand(c, h.x, h.y, h.rot || 0, s, h.grip, h.r); h.held?.(c, 'front'); });
}
function trayAt(c, q) { c.save(); c.translate(q.x, q.y); c.rotate(q.rot || 0); if (q.sx) c.scale(q.sx, 1); drawTray(c, q.half); if (q.spin) glint(c, q.half, q.spin); drawLoad(c, q.items || []); q.over?.(c); c.restore(); }
/** ถาดหมุนบนปลายนิ้ว: แสงวาบวิ่งรอบขอบ */
function glint(c, half, a) { c.save(); c.beginPath(); c.ellipse(0, -0.3, half * 0.94, TRAY.ry * 0.86, 0, 0, TAU); c.clip(); for (const o of [0, Math.PI]) { const x = Math.cos(a + o) * half * 0.62, y = Math.sin(a + o) * TRAY.ry * 0.5; E(c, x, y, half * 0.3, 1.8, 'rgba(255,255,255,.95)'); E(c, -y * 6, x * 0.07, half * 0.13, 1.3, 'rgba(232,184,96,.6)'); } c.restore(); }
/** อบทุกมุมหันล่วงหน้า (เรียกทีละงานต่อเฟรมก่อนผู้เล่นมาถึง) */
export const botParts = (k) => { const o = []; for (let i = -6; i <= 6; i++) { const q = i / 6 || 0; o.push(() => bake('pk:both' + q, [-36, -31, 72, 51], k, (u) => headArt(u, q)), () => bake('pk:bott' + q, [-28, -73.5, 56, 51.5], k, (u) => torsoArt(u, q)), () => bake('pk:botb' + q, [-27, -34, 54, 17], k, (u) => cupArt(u, q))); } return o; };
export { mix, clamp };
