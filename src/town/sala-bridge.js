// src/town/sala-bridge.js
// ─────────────────────────────────────────────────────────────
// สะพานศาลาแมวหลวง (ผู้ใช้ 24 ธ.ค. 2026 — ไฟล์ "สะพานศาลาแมวหลวงแห่งสวนไทย") วาดใหม่ทั้งหลัง
//   พิกัด: 0 = กลางสะพาน (BRIDGE.rx) · y = หน่วยเมือง · ความโค้งมาจาก deckLift ตัวเดียวกับที่น้องเดิน
//   ศาลา ม้านั่ง โคม รูปปั้น: วาดด้วยพิกเซลของภาพแบบ (SALA.k / ox / oy ใน layout.js)
//   ทางลาด (หลัง → หน้า): ราวหลังครีมหัวทอง → ทางเดินหินครีมปูพรมชมพูขอบทอง → ราวหน้า → แถบครีมเพชรทอง → เส้นทอง → กำแพงอิฐม่วง → ฐานม่วงริมน้ำ
//   ชั้นภาพ: ตัวสะพาน (drawBody) → ซุ้มข้ามน้ำ (drawArch · หลังเรือ) → ศาลา (drawSalaBack) → น้อง → เสาหน้า (drawSalaFront)
// ไม่มีเส้นขอบตัด: แยกชิ้นด้วยแสง/เงาในเนื้อ · ทุกปลายฝังในชิ้นข้าง ๆ
// ─────────────────────────────────────────────────────────────
import { H, GY, ROAD_B, DEPTH, BRIDGE, DECK_Y, SALA, STATUES, WALK_IN, deckLift } from './layout.js';
import { TAU, G, P, E, inside, paw } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';

const FLAT = BRIDGE.flat, HALF = BRIDGE.half;
const F0 = DECK_Y + DEPTH;                 // ขอบหน้าลานไม้
const BAND = 14, GOLDH = 3.4;              // แถบเพชรทองใต้ขอบทางเดิน · เส้นทองใต้แถบ
const WATER = ROAD_B + 16, FOOT = WATER + 12;   // ผิวน้ำชิดกำแพง · ก้นฐานม่วง
const PIER_IN = HALF - 20, PIER_OUT = FLAT;     // ตอม่อ (ขอบใน–นอก)
export const ARCH = { cy: 360, rx: PIER_IN - 4, ry: 47 };   // ช่องโค้งใต้สะพาน (ยอด 313 — น้องนั่งเรือลอดได้)
export const ARCH_HALF = FLAT + 6;         // ครึ่งความกว้างของช่วงข้ามน้ำ (รวมฐานตอม่อ)

const ink = (a) => `rgba(110,52,44,${a})`, plum = (a) => `rgba(84,38,110,${a})`, white = (a) => `rgba(255,255,255,${a})`;
const GOLD = ['#FFE58E', '#FBC945', '#EDA62C'], GOLD_X = ['#E59F2A', '#FFD75E', '#FFE99A', '#F6BE3C', '#D98E22'];
const CREAM = ['#FFFAEF', '#FFF0DD', '#F5DCC6'], PINK = '#F0769A';

/** สัดส่วนสะพาน: ในเมือง = BRIDGE จริง · บนแผนที่หน้าแรกย่อทางลาดให้สั้นลงได้ */
export function geometry(ramp = BRIDGE.ramp) {
  const end = FLAT + ramp, b = { x0: -end, x1: end, ramp, rise: BRIDGE.rise };
  return { end, ramp, top: (x) => GY - deckLift(x, b) };
}

// ── ตัวช่วย ───────────────────────────────────────────────────
/** จุดตามแนวโค้ง a → b (เลื่อนลง dy) ต่อท้ายเส้นทาง p */
function follow(p, g, a, b, dy, start = false) {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / 4));
  for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n, y = g.top(x) + dy; if (start && !i) p.moveTo(x, y); else p.lineTo(x, y); }
  return p;
}
const curve = (g, a, b, dy) => follow(new Path2D(), g, a, b, dy, true);
/** แถบตามแนวโค้งระหว่างระดับ y0 กับ y1 (วัดจากเส้นเท้า) */
function ribbon(g, a, b, y0, y1) { const p = follow(new Path2D(), g, a, b, y0, true); follow(p, g, b, a, y1); p.closePath(); return p; }
/** เส้นขนานแนวโค้ง ไว้ลงแสง/เงาในแถบ */
function edge(c, g, a, b, dy, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.stroke(curve(g, a, b, dy)); }
// เงานุ่มทุกชนิดในไฟล์นี้ใช้ไล่สี/เส้นซ้อน — ห้ามใช้ ctx.filter: Safari (iPhone) ไม่รองรับ เงาจะกลายเป็นแผ่นแข็ง
/** ขอบฟุ้ง: เส้นหนาซ้อนกันกึ่งกลางเดียว (เข้มสุดที่เส้น จางออกจนถึง w/2) */
export function feather(c, p, col, a, w, n = 8) {
  c.save(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col(a / n);
  for (let i = 1; i <= n; i++) { c.lineWidth = (w * i) / n; c.stroke(typeof p === 'string' ? new Path2D(p) : p); }
  c.restore();
}
/** ดวงเงา/แสงวงรีขอบฟุ้ง (rx, ry = ขอบนอกสุด) */
export function blob(c, x, y, rx, ry, col, a) {
  c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, col(a)); g.addColorStop(0.45, col(a * 0.72)); g.addColorStop(1, col(0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
}
/** เงา/แสงตามแนวโค้ง: เข้มสุดที่ระดับ y0 จางหมดที่ y1 (ผู้เรียก clip เอง — แผ่ออกสองข้างเท่ากัน) */
const soft = (c, g, a, b, y0, y1, col, k) => feather(c, curve(g, a, b, y0), col, k, Math.abs(y1 - y0) * 2, Math.ceil(Math.abs(y1 - y0) * 1.4));
const rose = (a) => `rgba(168,32,88,${a})`, blush = (a) => `rgba(255,206,218,${a})`, sand = (a) => `rgba(206,146,120,${a})`;
const fall = (c, x, y, w, h, a, col = ink) => { c.fillStyle = G(c, 0, y, 0, y + h, col(a), col(0)); c.fillRect(x, y, w, h); };
const side = (c, x, y, w, h, a, col = ink) => { c.fillStyle = G(c, x, 0, x + w, 0, col(a), col(0)); c.fillRect(Math.min(x, x + w), y, Math.abs(w), h); };
/** วาดในพิกเซลของภาพแบบ (ศาลา ม้านั่ง โคม) */
const art = (c, fn) => { c.save(); c.translate(0, SALA.eave); c.scale(SALA.k, SALA.k); c.translate(-SALA.ox, -SALA.oy); fn(c); c.restore(); };
const pair = (c, fn) => { fn(c); c.save(); c.translate(2 * SALA.ox, 0); c.scale(-1, 1); fn(c); c.restore(); };
const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
/** เพชรสี่แฉกขอบโค้ง (ลายทองบนแถบครีม) */
function gem(c, x, y, r, slope = 0, rim = '#EBA63A', core = '#FFF3C4') {
  const d = (k) => `M0 ${-r * k} Q${r * 0.28 * k} ${-r * 0.28 * k} ${r * 1.12 * k} 0 Q${r * 0.28 * k} ${r * 0.28 * k} 0 ${r * k} Q${-r * 0.28 * k} ${r * 0.28 * k} ${-r * 1.12 * k} 0 Q${-r * 0.28 * k} ${-r * 0.28 * k} 0 ${-r * k}Z`;
  c.save(); c.translate(x, y); c.rotate(Math.atan(slope));
  P(c, d(1), rim); P(c, d(0.62), core); E(c, 0, 0, r * 0.2, r * 0.2, '#F3B443');
  c.restore();
}
/** ดอกสี่กลีบครีมบนแถบชมพู */
function flower(c, x, y, r, slope = 0) {
  c.save(); c.translate(x, y); c.rotate(Math.atan(slope));
  for (let i = 0; i < 4; i++) {
    c.save(); c.rotate((i * TAU) / 4 + 0.12);
    c.translate(0, 0.7); P(c, `M0 ${r * 0.1} C${-r * 0.55} ${-r * 0.25} ${-r * 0.5} ${-r * 0.85} 0 ${-r} C${r * 0.5} ${-r * 0.85} ${r * 0.55} ${-r * 0.25} 0 ${r * 0.1}Z`, 'rgba(176,46,92,.35)'); c.translate(0, -0.7);
    P(c, `M0 ${r * 0.1} C${-r * 0.55} ${-r * 0.25} ${-r * 0.5} ${-r * 0.85} 0 ${-r} C${r * 0.5} ${-r * 0.85} ${r * 0.55} ${-r * 0.25} 0 ${r * 0.1}Z`, G(c, 0, -r, 0, 0, '#FFFDF0', '#FFEFC6'));
    c.restore();
  }
  E(c, 0, 0, r * 0.2, r * 0.2, '#F5B540');
  c.restore();
}
/** หัวเสาทองทรงไข่บนคอเสา — ฐานไข่ที่ (x, y) */
function finial(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const egg = 'M0 -17 C3.6 -14.6 6.6 -10 6.6 -5.6 C6.6 -1.6 4 0.6 0 0.6 C-4 0.6 -6.6 -1.6 -6.6 -5.6 C-6.6 -10 -3.6 -14.6 0 -17Z';
  const p = solid(c, egg, GOLD_X, 0, 0, { hi: 0, lo: 0, across: [-6.6, 6.6] });
  inside(c, p, () => { c.fillStyle = G(c, 0, -9, 0, 1, ink(0), ink(0.3)); c.fillRect(-7, -9, 14, 10); E(c, -1.9, -8.6, 1.7, 4, white(0.6), 0.22); });
  solid(c, box(-7, -0.4, 14, 4, 1.8), GOLD, -0.4, 3.6, { hi: 0.7, lo: 0.3, w: 1.6 });
  c.restore();
}

// ── ทางลาด + ราวสองฝั่ง + พรม (ผู้ใช้ 24 ธ.ค. 2026: เสาสองฝั่งเหมือนสะพานเก่า · พรมเป็นผืนเดียว) ──────
// ราวสองฝั่งชุดเดียวกันเป๊ะ (ผู้ใช้ 25 ธ.ค. 2026 "เสากั้นให้เท่า ๆ กันทั้งสองฝั่งตรงข้าม"): เสาตรงกันทุกคู่ สูง/กว้าง/ช่องลูกกรงเท่ากัน
//   RAIL.beam/post = หัวราว/หัวเสาสูงจากโคน · foot = ระดับโคนราว [หลัง, หน้า] วัดจากขอบหลังทางเดิน · พรมอยู่กลางเส้นที่น้องเดิน (WALK_IN)
const RAIL = { beam: 27, post: 31, w: 11.5, cap: 0.84, bar: 7.4, stick: 4.5, gap: 10.8, gap0: 60, foot: [3, DEPTH] };
const CARPET = [WALK_IN - 9.3, WALK_IN + 9.3];
const span = (a, b, gap) => { const n = Math.max(1, Math.round((b - a) / gap)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** ตำแหน่งเสาราวฝั่งขวา (ฝั่งซ้ายสะท้อน): ริมลานไม้ → ปลายสะพาน ห่างเท่า ๆ กัน */
const postsOf = (g) => span(FLAT + 9, g.end - 8, RAIL.gap0);

/** ลูกกรงแบ่งเท่า ๆ กันในแต่ละช่วงเสา + คานบน · y0/y1 = ระดับหัวคาน/โคนลูกกรง */
function balusters(c, g, xs, y0, y1, w, gap, bar) {
  for (let i = 1; i < xs.length; i++) {
    const u = xs[i - 1] + 6, v = xs[i] - 6, n = Math.max(1, Math.round((v - u) / gap));
    for (let k = 0; k < n; k++) {
      const x = u + ((k + 0.5) * (v - u)) / n, y = g.top(x);
      c.fillStyle = G(c, x - w / 2, 0, x + w / 2, 0, '#FFF9EE', '#FBE8D6', '#E8C8B4'); c.fillRect(x - w / 2, y + y0 + bar - 2, w, y1 - y0 - bar + 2);
      fall(c, x - w / 2, y + y0 + bar, w, 7, 0.26);
    }
  }
  const a = xs[0], b = xs[xs.length - 1], beam = ribbon(g, a, b, y0, y0 + bar);
  c.fillStyle = '#FFF1E0'; c.fill(beam);
  inside(c, beam, () => { soft(c, g, a, b, y0 + bar, y0 + bar * 0.35, sand, 0.6); edge(c, g, a, b, y0 + 0.8, 2.8, '#FFFDF6'); });
}
/** เสาครีมหัวทองหนึ่งต้น: ระดับหัวเสา y0 → โคน y1 */
function railPost(c, x, y, y0, y1, w, k) {
  side(c, x + w / 2, y + y0 + 12, 5, y1 - y0 - 16, 0.15);
  c.fillStyle = G(c, x - w / 2, 0, x + w / 2, 0, '#FFF4E4', '#FFFDF6', '#FBEBDA', '#E9CBB8'); c.fill(box(x - w / 2, y + y0, w, y1 - y0, 1));
  fall(c, x - w / 2, y + y0, w, 7, 0.26);
  finial(c, x, y + y0 - 3.4 * k, k);
}
/** ฐานเสาครีมเล็ก */
const plinthAt = (c, x, y) => solid(c, box(x - 7.6, y - 2.6, 15.2, 5, 1.6), CREAM, y - 2.6, y + 2.4, { hi: 0.9, lo: 0.3, w: 1.6 });
function backRail(c, g) {
  const p = postsOf(g), xs = [...p.map((x) => -x).reverse(), ...p], f = RAIL.foot[0];
  balusters(c, g, xs, f - RAIL.beam, f + 1, RAIL.stick, RAIL.gap, RAIL.bar);
  for (const x of xs) { railPost(c, x, g.top(x), f - RAIL.post, f + 1, RAIL.w, RAIL.cap); plinthAt(c, x, g.top(x) + f); }
}
/** ราวหน้าหนึ่งฝั่ง: ยืนบนขอบหน้าทางเดิน · ต้นสุดท้ายเป็นเสาริมน้ำฐานทอง ปิดปลายกำแพง */
export function frontRail(c, g, d) {
  const p = postsOf(g), xs = d < 0 ? p.map((x) => -x).reverse() : p, f = RAIL.foot[1];
  balusters(c, g, xs, f - RAIL.beam, f, RAIL.stick, RAIL.gap, RAIL.bar);
  for (const x of xs) {
    const last = Math.abs(x) > g.end - 9, y = g.top(x);
    railPost(c, x, y, f - RAIL.post, last ? FOOT - y - 6 : f + 1.5, RAIL.w, RAIL.cap);
    if (last) { solid(c, box(x - 9, FOOT - 11, 18, 12.5, 2), GOLD, FOOT - 11, FOOT + 1.5, { hi: 0.85, lo: 0.42, w: 2.2 }); solid(c, box(x - 8, FOOT - 15.4, 16, 5, 2.2), ['#FFD2DA', '#F794AA', '#E56F8C'], FOOT - 15.4, FOOT - 10.4, { hi: 0.6, lo: 0.3, w: 1.4 }); }
    else plinthAt(c, x, y + f);
  }
}

/** พรมชมพูผืนเดียว ขอบทองสองชั้น ดอกครีมเรียงกลาง ปลายพรมเฉียงมีพู่ */
function carpet(c, g, d) {
  const [u0, u1] = CARPET, a = d * (FLAT - 26), b0 = d * (g.end - 27), b1 = d * (g.end - 20);
  const shape = (e) => { const p = follow(new Path2D(), g, a, b0 - d * e, u0 + e, true); follow(p, g, b1 - d * e, a, u1 - e); p.closePath(); return p; };
  const all = shape(0);
  feather(c, all, ink, 0.3, 5, 4);                                     // เงารอบพรม (พรมหนานิด ๆ)
  // พู่ปลายพรม
  for (let i = 0; i <= 7; i++) { const t = i / 7, x = b0 + (b1 - b0) * t, u = u0 + 0.8 + (u1 - u0 - 1.6) * t, y = g.top(x) + u; P(c, `M${x - d} ${y} L${x + d * 6.4} ${y + 1}`, null, i % 2 ? '#F0B23A' : '#FFD970', 1.7); }
  c.fillStyle = '#F2B53A'; c.fill(all);
  inside(c, all, () => { edge(c, g, a, b1, u0 + 0.6, 1.2, '#FFE79C'); edge(c, g, a, b1, u1 - 0.4, 1, '#D8912A'); });
  const cloth = shape(2); c.fillStyle = PINK; c.fill(cloth);
  inside(c, cloth, () => {
    soft(c, g, a, b1, u0 + 2, u0 + 11, rose, 0.42); soft(c, g, a, b1, u1 - 2, u1 - 10, blush, 0.55);
    c.strokeStyle = 'rgba(255,240,214,.85)'; c.lineWidth = 0.9; c.stroke(shape(3.7));
  });
  // ดอกอยู่กลางระหว่างเสาหน้า (หัวเสาไม่บังดอก) ขนาบด้วยเพชรเล็กสองข้าง
  const m = (u0 + u1) / 2, xs = postsOf(g);
  for (let i = 1; i < xs.length; i++) for (const e of [-1, 0, 1]) {
    const X = d * ((xs[i - 1] + xs[i]) / 2 + e * 13.5 - (i === xs.length - 1 ? 7 : 0)), k = (g.top(X + 4) - g.top(X - 4)) / 8;
    if (e && i === xs.length - 1) continue;   // ช่องสุดท้ายมีปลายพรม: เหลือดอกเดียว
    if (e) gem(c, X, g.top(X) + m, 3.2, k, '#FFD79A', '#FFF8E0'); else flower(c, X, g.top(X) + m, 6.4, k);
  }
}

/** พื้นทางลาดหนึ่งฝั่ง (d = −1 ซ้าย · 1 ขวา): หินครีม + พรม + ขอบหน้า */
function ramp(c, g, d) {
  const a = d < 0 ? -g.end : FLAT - 26, b = d < 0 ? -FLAT + 26 : g.end;
  const all = ribbon(g, a, b, -3.4, DEPTH + 1);
  c.fillStyle = '#FFF0DF'; c.fill(all);
  inside(c, all, () => {
    // รอยต่อแผ่นหิน (เฉียงตามมุมมอง)
    for (let x = FLAT - 20; x < g.end + 10; x += 31) for (const [u, v] of [[4, CARPET[0]], [CARPET[1], DEPTH]]) {
      const X = (w) => d * (x + (w / DEPTH) * 12); P(c, `M${X(u)} ${g.top(X(u)) + u} L${X(v)} ${g.top(X(v)) + v}`, null, 'rgba(206,150,126,.42)', 1);
    }
    edge(c, g, a, b, 4.4, 1, 'rgba(206,150,126,.5)'); edge(c, g, a, b, -2.4, 2.4, '#FFFFFA');
    soft(c, g, a, b, DEPTH - 1, DEPTH - RAIL.beam + 8, sand, 0.34);           // เงานุ่มหลังราวหน้า
    // ขอบหน้าทางเดิน: สันครีมที่ราวยืน
    c.fillStyle = '#FFF6E8'; c.fill(ribbon(g, a, b, DEPTH - 3, DEPTH + 2)); edge(c, g, a, b, DEPTH - 2.4, 1.4, white(0.95));
  });
  carpet(c, g, d);
}

/** ช่องประตูโค้งบนกำแพงม่วง — x กลาง · h สูง · w กว้างช่องใน */
function niche(c, x, h, w) {
  const y = WATER + 0.5, arch = (e, t) => new Path2D(`M${x - w / 2 - e} ${y} V${y - h + w / 2 + t} A${w / 2 + e} ${w / 2 + e} 0 0 1 ${x + w / 2 + e} ${y - h + w / 2 + t} V${y}Z`);
  c.save(); c.translate(1.2, 1.6); c.fillStyle = plum(0.16); c.fill(arch(5.4, 0)); c.restore();
  const rim = arch(5, 0); c.fillStyle = G(c, 0, y - h - 5, 0, y, '#EFD6F7', '#D9B3E8', '#C294D8'); c.fill(rim);
  inside(c, rim, () => { c.save(); c.translate(0.8, 1.2); c.strokeStyle = white(0.55); c.lineWidth = 1.8; c.stroke(rim); c.restore(); });
  const door = arch(0, 0); c.fillStyle = G(c, 0, y - h, 0, y, '#8D54AA', '#A66EC0', '#B07CC9'); c.fill(door);
  inside(c, door, () => { c.save(); c.translate(1.6, 2.4); c.strokeStyle = plum(0.35); c.lineWidth = 5; c.stroke(door); c.restore(); });
  // ดอกบัวครีมกลางบาน
  c.save(); c.translate(x, y - h + w * 0.72); c.scale(w / 34, w / 34);
  for (const [r, l] of [[-1.35, 6.6], [1.35, 6.6], [-0.72, 8.4], [0.72, 8.4], [0, 10]]) { c.save(); c.rotate(r); P(c, `M0 2 C-3.6 -1 -3 ${-l * 0.7} 0 ${-l} C3 ${-l * 0.7} 3.6 -1 0 2Z`, G(c, 0, -l, 0, 2, '#FFFBE8', '#FFE7B8')); c.restore(); }
  P(c, 'M-2.4 2 H2.4 L0 7Z', '#FFE7B8'); E(c, 0, 1.4, 1.5, 1.5, '#F2AE3E');
  c.restore();
}

/** กำแพงใต้ทางลาดหนึ่งฝั่ง: แถบเพชรทอง เส้นทอง อิฐม่วง ช่องประตู ฐานริมน้ำ */
function wall(c, g, d) {
  const a = d * (FLAT - 8), b = d * g.end, lo = Math.min(a, b), hi = Math.max(a, b), T = DEPTH + BAND + GOLDH, face = new Path2D();
  follow(face, g, lo, hi, T - 1, true); face.lineTo(hi, WATER + 1); face.lineTo(lo, WATER + 1); face.closePath();
  c.save(); c.beginPath(); c.rect(lo - 2, 0, hi - lo + 4, WATER + 1); c.clip();
  c.fillStyle = G(c, 0, F0 + 14, 0, WATER, '#F3E2FB', '#EAD3F7', '#DDBDEF'); c.fill(face);
  inside(c, face, () => {
    const rh = 15.4, bw = 37;
    for (let r = 0, y = WATER - rh; y > F0; y -= rh, r++) for (let i = 0, x = lo - (r % 2 ? bw * 0.42 : 0) - 3; x < hi; x += bw, i++) {
      const t = (r * 7 + i * 5) % 6;
      if (t < 2) { c.fillStyle = t ? white(0.13) : plum(0.045); c.fillRect(x + 1, y + 1, bw - 2, rh - 2); }
      c.fillStyle = plum(0.17); c.fillRect(x, y, bw, 1.1); c.fillRect(x, y, 1.1, rh);
      c.fillStyle = white(0.4); c.fillRect(x + 1.1, y + 1.1, bw - 2, 1); c.fillRect(x + 1.1, y + 1.1, 0.9, rh - 2);
    }
    // เงาใต้แถบทอง (ไล่จางหลายชั้น)
    soft(c, g, lo, hi, T - 1, T + 17, plum, 0.34);
    side(c, d * PIER_OUT, F0, d * 26, 130, 0.24, plum);   // เงาตอม่อ
  });
  c.restore();
  for (const [dx, h, w] of g.ramp > 300 ? [[70, 57, 25], [150, 44, 21]] : [[58, 52, 23]]) niche(c, d * (FLAT + dx), h, w);
  // ฐานม่วงริมน้ำ
  const base = box(lo, WATER, hi - lo, FOOT - WATER, 1.5); c.fillStyle = G(c, 0, WATER, 0, FOOT, '#D5AEE6', '#BF8FD6', '#A874C4'); c.fill(base);
  c.fillStyle = white(0.5); c.fillRect(lo, WATER, hi - lo, 1.5); c.fillStyle = plum(0.2); c.fillRect(lo, WATER + 3.2, hi - lo, 0.9);
  // แถบครีมเพชรทอง + เส้นทอง
  const band = ribbon(g, lo, hi, DEPTH, DEPTH + BAND + 1); c.fillStyle = '#FDEBD5'; c.fill(band);
  inside(c, band, () => { soft(c, g, lo, hi, DEPTH, DEPTH + 5.5, sand, 0.5); soft(c, g, lo, hi, DEPTH + BAND + 1, DEPTH + BAND - 5, sand, 0.46); });
  for (let x = FLAT + 22; x < g.end - 18; x += 31.5) { const X = d * x, k = (g.top(X + 4) - g.top(X - 4)) / 8; gem(c, X, g.top(X) + DEPTH + BAND * 0.52, 4.7, k); }
  edge(c, g, lo, hi, DEPTH + BAND + 1.7, GOLDH, '#F6BC3C'); edge(c, g, lo, hi, DEPTH + BAND + 0.7, 1.1, '#FFE28A'); edge(c, g, lo, hi, DEPTH + BAND + 3, 0.9, '#D98E26');
}

/** ลานไม้กลางสะพาน (สี่เหลี่ยมคางหมูตามมุมมอง) */
function deck(c) {
  const y0 = DECK_Y - 3, w0 = FLAT - 25, w1 = FLAT + 1, p = new Path2D(`M${-w0} ${y0} H${w0} L${w1} ${F0} H${-w1}Z`);
  c.save(); c.translate(0, 0); c.fillStyle = 'rgba(120,40,60,.18)'; c.fill(new Path2D(`M${-w0 - 4} ${y0 + 3} L${-w1 - 7} ${F0} H${-w1 + 4} L${-w0 + 6} ${y0 + 3}Z M${w0 + 4} ${y0 + 3} L${w1 + 7} ${F0} H${w1 - 4} L${w0 - 6} ${y0 + 3}Z`)); c.restore();
  c.fillStyle = G(c, 0, y0, 0, F0, '#A5622F', '#B97339', '#CB8746', '#D6954F'); c.fill(p);
  inside(c, p, () => {
    const ys = [y0, y0 + 9, y0 + 19.5, y0 + 31, y0 + 43.5, F0 + 2];
    for (let r = 0; r < 5; r++) {
      const y = ys[r], h = ys[r + 1] - y;
      c.fillStyle = r % 2 ? white(0.05) : 'rgba(90,40,10,.05)'; c.fillRect(-w1, y, w1 * 2, h);
      if (r) { c.fillStyle = 'rgba(92,42,14,.34)'; c.fillRect(-w1, y, w1 * 2, 1.1); c.fillStyle = 'rgba(255,220,160,.38)'; c.fillRect(-w1, y + 1.1, w1 * 2, 1); }
      for (let i = -3; i <= 3; i++) { const x = (i + (r % 2 ? 0.5 : 0.08)) * 62, s = x / w1; c.strokeStyle = 'rgba(92,42,14,.28)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + s * r * 4, y); c.lineTo(x + s * (r + 1) * 4, y + h); c.stroke(); }
      // ลายไม้เบา ๆ
      for (let i = 0; i < 9; i++) { const x = -170 + i * 41 + ((r * 23) % 31); c.strokeStyle = 'rgba(110,56,22,.13)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, y + h * 0.42); c.quadraticCurveTo(x + 12, y + h * (0.3 + 0.1 * (i % 3)), x + 25, y + h * 0.46); c.stroke(); }
    }
    // เงาหลังคา/ม้านั่ง + เงาสะท้อนขัดมัน
    fall(c, -w1, y0, w1 * 2, 20, 0.22);
    const bark = (a) => `rgba(70,28,8,${a})`; blob(c, 0, DECK_Y + 5, 62, 10, bark, 0.5); for (const x of SALA.posts) blob(c, x + 3, F0 - 8, 20, 7.4, bark, 0.5);
    for (const [x, w] of [[-88, 42], [20, 60], [128, 34]]) { c.fillStyle = G(c, x - w / 2, 0, x + w / 2, 0, white(0), white(0.17), white(0)); c.fillRect(x - w / 2, y0 + 20, w, 34); }
    c.fillStyle = 'rgba(255,226,170,.75)'; c.fillRect(-w1, F0 - 2, w1 * 2, 2);
  });
}

// ── รูปปั้นแมวมงกุฎ ───────────────────────────────────────────
/** พิกเซลแบบ: กลางแท่น x 110 · ฐานแท่นทอง y 650 → วางบนฐานหินที่สูงจากถนน 22 */
export function statue(c, x, face) {
  c.save(); c.translate(x, 0);
  blob(c, 0, GY + 4.6, 58, 9, plum, 0.36);
  // ฐาน: แถบม่วงเพชรทอง → ขอบครีม → ก้อนหินครีม
  solid(c, box(-45, GY + 1.5, 90, 4, 1), ['#E2BDEE', '#C596DA'], GY + 1.5, GY + 5.5, { hi: 0.6, lo: 0.2, w: 1.4, ink: plum });
  solid(c, box(-43, GY - 6, 86, 8.5, 0.6), ['#CF9BE0', '#BC84D3', '#A970C4'], GY - 6, GY + 2.5, { hi: 0.2, lo: 0.2, w: 1.6, ink: plum });
  fall(c, -43, GY - 6, 86, 3.4, 0.24, plum);
  gem(c, 0, GY - 1.8, 4); gem(c, -25, GY - 1.8, 2.9); gem(c, 25, GY - 1.8, 2.9);
  solid(c, box(-44.5, GY - 10.6, 89, 5.2, 1.2), CREAM, GY - 10.6, GY - 5.4, { hi: 0.9, lo: 0.2, w: 1.6 });
  solid(c, box(-40, GY - 20, 80, 10, 0.6), ['#F9E4D0', '#FFF2E0', '#FBE4D0'], GY - 20, GY - 10, { hi: 0, lo: 0.16, w: 2 });
  c.fillStyle = 'rgba(206,150,126,.4)'; c.fillRect(-0.6, GY - 18, 1.2, 8); c.fillStyle = white(0.7); c.fillRect(0.6, GY - 18, 0.9, 8);
  solid(c, box(-42, GY - 23.6, 84, 4.6, 1.2), CREAM, GY - 23.6, GY - 19, { hi: 0.95, lo: 0.2, w: 1.6 });
  // แท่นทอง + ตัวแมว (พิกเซลแบบ)
  c.translate(0, GY - 22); c.scale(face * SALA.k, SALA.k); c.translate(-111, -650);
  E(c, 113, 651, 62, 5, ink(0.28));
  solid(c, box(65, 566, 94, 70, 1), ['#F4DACA', '#FFF3E6', '#FFF8EE', '#F6DFD2', '#E5BFB4'], 0, 0, { hi: 0, lo: 0, across: [65, 159] });
  fall(c, 65, 564, 94, 14, 0.24);
  const plate = 'M84 575 H137 L142 580 V616 L137 621 H84 L79 616 V580Z'; P(c, 'M84 573 H137 L144 580 V616 L137 623 H84 L77 616 V580Z', white(0.7));
  const pk = solid(c, plate, ['#EE6E92', '#F884A2', '#FB93AC'], 575, 621, { hi: 0, lo: 0 }); inside(c, pk, () => { fall(c, 77, 575, 66, 8, 0.26, (a) => `rgba(150,26,70,${a})`); side(c, 79, 575, 8, 48, 0.2, (a) => `rgba(150,26,70,${a})`); });
  paw(c, 111, 602, 1.72, 'rgba(160,30,74,.25)'); paw(c, 110.6, 600.4, 1.72, '#FFF9EA');
  solid(c, box(57, 632, 110, 19, 4), GOLD, 632, 651, { hi: 0.8, lo: 0.35, w: 4 });
  solid(c, box(57, 549, 110, 18, 4), GOLD, 549, 567, { hi: 0.85, lo: 0.35, w: 4 });
  // ตัวแมวหินอ่อน
  const fur = ['#FFFCF2', '#FFF3DF', '#F8DFC8'];
  const tail = solid(c, 'M72 546 C54 538 48 520 50 506 C52 492 60 487 66 489 C72 491 73 498 70 504 C66 512 66 524 78 534Z', ['#F2D6C2', '#FFF3E0', '#F3D8C4'], 0, 0, { hi: 0, lo: 0, across: [48, 78] });
  inside(c, tail, () => side(c, 80, 484, -18, 66, 0.2));
  const body = solid(c, 'M89 452 C80 482 64 500 63 522 C62 538 68 549 78 550 H150 C160 549 165 538 164 522 C163 500 147 482 139 452Z', fur, 460, 552, { hi: 0, lo: 0 });
  inside(c, body, () => {
    side(c, 60, 450, 26, 104, 0.12); side(c, 168, 450, -34, 104, 0.2);
    feather(c, 'M92 494 C84 512 86 534 91 546', ink, 0.17, 12); feather(c, 'M136 494 C144 512 142 534 137 546', ink, 0.19, 12); feather(c, 'M113.6 508 V548', ink, 0.18, 10);
    blob(c, 102, 512, 11, 32, white, 0.6); blob(c, 125, 512, 11, 32, white, 0.55);
    fall(c, 84, 458, 60, 20, 0.3);
  });
  for (const [x1, w] of [[77, 11], [150, 11], [102.6, 10.6], [124.4, 10.6]]) { E(c, x1, 545.6, w, 6.8, ink(0.16)); E(c, x1, 544, w, 6.6, G(c, 0, 537, 0, 551, '#FFFBF0', '#F9E3CE')); }
  for (const x1 of [73.5, 79.5, 99.4, 105.4, 121.6, 127.6, 147.5, 153.5]) P(c, `M${x1} 543 V549`, null, ink(0.26), 1.4);
  // ปลอกคอทอง + ดอกพิกุล
  const col = solid(c, 'M84 455 C94 470 134 470 144 455 L142 468 C132 481 96 481 86 468Z', GOLD, 455, 480, { hi: 0.6, lo: 0.35, w: 3.6 }); inside(c, col, () => fall(c, 84, 454, 62, 9, 0.3));
  for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 - Math.PI / 2; E(c, 114 + Math.cos(a) * 6.4, 475 + Math.sin(a) * 6.8, 4.6, 4.6, i % 2 ? '#F2AE33' : '#FFCB4E'); }
  E(c, 114, 475, 4.4, 4.4, '#FFF0B4'); E(c, 113, 474, 1.7, 1.7, '#FFFFFF');
  // หู → หัว → มงกุฎ
  for (const m of [1, -1]) {
    c.save(); c.translate(114, 0); c.scale(m, 1);
    solid(c, 'M-37 424 C-40 404 -36 388 -31 382 C-27 380 -14 392 -9 404Z', ['#F7DFCB', '#FFF6E8'], 0, 0, { hi: 0, lo: 0, across: [-38, -8] });
    P(c, 'M-32 416 C-34 402 -31 392 -29 390 C-26 391 -20 398 -17 404Z', G(c, 0, 390, 0, 416, '#FF9FB4', '#F47C98')); c.restore();
  }
  const head = solid(c, 'M114 402 C140 402 155 417 155 435 C155 454 138 464 114 464 C90 464 73 454 73 435 C73 417 88 402 114 402Z', ['#FFFDF5', '#FFF5E4', '#FAE3CE'], 402, 464, { hi: 0, lo: 0 });
  inside(c, head, () => { side(c, 72, 400, 16, 66, 0.1); side(c, 157, 400, -20, 66, 0.16); blob(c, 102, 417, 25, 14, white, 0.9); });
  E(c, 91, 441, 6.4, 3.6, 'rgba(255,138,152,.34)'); E(c, 137, 441, 6.4, 3.6, 'rgba(255,138,152,.34)');
  c.lineCap = 'round';
  for (const e of [97.6, 130.4]) P(c, `M${e - 7.6} 432.4 C${e - 4} 425.4 ${e + 4} 425.4 ${e + 7.6} 432.4`, null, '#8A5648', 3);
  P(c, 'M110.4 434 C112 432.6 116 432.6 117.6 434 C117.4 436.6 115.4 438 114 438.2 C112.6 438 110.6 436.6 110.4 434Z', '#F58AA0');
  P(c, 'M114 438 V440 C112.6 444 107 444.4 104.4 440.6 M114 440 C115.4 444 121 444.4 123.6 440.6', null, '#E0708A', 2.2);
  for (const m of [1, -1]) { c.save(); c.translate(114, 0); c.scale(m, 1); P(c, 'M-37 433 L-23 436 M-36 443 L-23.6 440.6', null, 'rgba(232,142,124,.75)', 1.7); c.restore(); }
  const crown = solid(c, 'M95 403 L92.6 386.6 C97 387 100 389 102.4 391 C104 384 108 379.6 110.4 378.4 A5.2 5.2 0 1 1 117.6 378.4 C120 379.6 124 384 125.6 391 C128 389 131 387 135.4 386.6 L133 403 C121 406.4 107 406.4 95 403Z', GOLD, 370, 405, { hi: 0.75, lo: 0.4, w: 3.4 });
  inside(c, crown, () => { P(c, 'M95 398 C107 401.4 121 401.4 133 398', null, 'rgba(200,120,20,.45)', 1.6); E(c, 112, 373, 1.6, 2, white(0.85)); });
  P(c, 'M114 386 L118 392.4 L114 398.6 L110 392.4Z', '#F2708E'); P(c, 'M114 386 L115 392 L110 392.4Z', '#FFB4C4');
  c.restore();
}

/** ตัวสะพานทั้งหมดที่อยู่หลังเรือ: ราว ทางลาด กำแพง ลานไม้ รูปปั้น · d = เฉพาะฝั่ง (0 = ทั้งหลัง) */
export function drawBody(c, g, d = 0, statues = true) {
  const sides = d ? [d] : [-1, 1];
  backRail(c, g);
  for (const s of sides) { ramp(c, g, s); wall(c, g, s); frontRail(c, g, s); }
  deck(c);
  if (statues) for (const s of sides) statue(c, s * (g.end + STATUE_GAP), -s);
}
const STATUE_GAP = STATUES[1].x - BRIDGE.x1;

// ── ช่วงข้ามน้ำ (หลังเรือ): แถบหน้าลานไม้ ซุ้มโค้ง ตอม่อ ตราอุ้งเท้า ───────────────
export function drawArch(c) {
  c.save(); c.beginPath(); c.rect(-ARCH_HALF - 4, 0, ARCH_HALF * 2 + 8, WATER + 13); c.clip();   // ใต้ฐานทอง = น้ำ
  const { cy, rx, ry } = ARCH, hole = (e) => `M${-rx - e} ${H + 4} V${cy} A${rx + e} ${ry + e} 0 0 1 ${rx + e} ${cy} V${H + 4}`;
  const face = new Path2D(`M${-FLAT} ${F0} H${FLAT} V${H + 4} H${-FLAT}Z ${hole(8.6)}Z`);
  // ผนังอิฐครีมเหนือซุ้ม
  c.fillStyle = G(c, 0, F0, 0, cy + 10, '#FFF1E0', '#FFF6EA', '#F8E2D2'); c.fill(face, 'evenodd');
  c.save(); c.clip(face, 'evenodd');
  const rh = 15.4, bw = 40;
  for (let r = 0, y = F0 + BAND; y < H; y += rh, r++) for (let x = -bw * 5 + (r % 2 ? bw / 2 : 0); x < bw * 5; x += bw) {
    c.fillStyle = ink(0.13); c.fillRect(x, y, bw, 1); c.fillRect(x, y, 1, rh); c.fillStyle = white(0.7); c.fillRect(x + 1, y + 1, bw - 2, 0.9); c.fillRect(x + 1, y + 1, 0.8, rh - 1);
  }
  fall(c, -FLAT, F0 + BAND, FLAT * 2, 12, 0.24); for (const d of [-1, 1]) side(c, d * PIER_IN, F0 + BAND, -d * 13, 60, 0.18);
  c.restore();
  // ท้องซุ้มม่วง (ความหนาของสะพาน) + เส้นทองขอบซุ้ม
  const under = new Path2D(`${hole(8.6)} H${rx} V${cy} A${rx} ${ry} 0 0 0 ${-rx} ${cy} V${H + 4}Z`);
  c.fillStyle = G(c, 0, cy - ry - 9, 0, H, '#D7B1EA', '#C091DA', '#A877C8'); c.fill(under);
  inside(c, under, () => { for (const [e, w] of [[8.6, 3], [8.6, 7], [8.6, 11]]) P(c, hole(e), null, plum(0.15), w); P(c, hole(0), null, white(0.4), 1.8); });
  P(c, hole(9.6), null, '#EFAE34', 3.6); P(c, hole(10.6), null, '#FFE08A', 1.3); P(c, hole(8), null, 'rgba(190,112,24,.7)', 0.9);
  // เงาใต้ซุ้ม (ทับเรือที่ลอดผ่านด้วย)
  c.fillStyle = G(c, 0, cy - ry, 0, WATER + 10, 'rgba(66,34,112,.46)', [0.45, 'rgba(66,34,112,.15)'], 'rgba(66,34,112,0)'); c.fill(new Path2D(hole(0) + 'Z'));
  // ตอม่อครีม กลีบบัวชมพู ฐานทอง
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    const w = PIER_OUT - PIER_IN, by = WATER - 3, m = (PIER_IN + PIER_OUT) / 2;
    solid(c, box(PIER_IN, F0 + BAND - 1, w, by - F0 - BAND + 4, 0), d > 0 ? ['#F5DDD2', '#FFF9F0', '#FFF4E8', '#F0D3CB'] : ['#E9C9C4', '#FBE9DD', '#FFF9F0', '#F7E2D6'], 0, 0, { hi: 0, lo: 0, across: [PIER_IN, PIER_OUT] });
    fall(c, PIER_IN, F0 + BAND, w, 15, 0.26); c.fillStyle = G(c, 0, by - 46, 0, by, 'rgba(226,160,190,0)', 'rgba(226,150,188,.34)'); c.fillRect(PIER_IN, by - 46, w, 46);
    for (const [x, h, pw] of [[-9, 14, 13], [9, 14, 13], [-17, 13.5, 12], [17, 13.5, 12], [0, 18, 15]]) petal(c, m + x, by + 2, pw, h + 2);
    solid(c, box(PIER_IN - 5, by, w + 10, 17, 2.4), GOLD, by, by + 17, { hi: 0.85, lo: 0.42, w: 2.6 });
    c.fillStyle = G(c, PIER_IN - 5, 0, PIER_OUT + 5, 0, 'rgba(190,110,20,.3)', 'rgba(255,255,255,0)', 'rgba(190,110,20,.18)'); c.fillRect(PIER_IN - 5, by + 1, w + 10, 15);
    c.restore();
  }
  // แถบครีมเพชรทองหน้าลานไม้
  const band = box(-FLAT - 2, F0, FLAT * 2 + 4, BAND, 1.4); solid(c, band, ['#FFF7EA', '#FEEDD8', '#F8DDC2'], F0, F0 + BAND, { hi: 0.95, lo: 0.24, w: 2 });
  for (let i = 1; i <= 5; i++) for (const d of [-1, 1]) gem(c, d * (i * 35.5 + 1), F0 + BAND * 0.52, 5.2);
  // ช่อใบทองสองข้าง + ตราอุ้งเท้า
  for (const d of [-1, 1]) {
    c.save(); c.translate(0, F0 + 20); c.scale(d, 1);
    P(c, 'M13 1 C24 8 36 4 45 -2', null, '#E8A431', 2.2);
    for (const [x, y, r, l, w] of [[17, 1, 0.5, 13, 4.6], [19, 2, -0.75, 13, 4.6], [28, 4, 0.32, 12, 4.2], [30, 3.4, -0.85, 11, 4], [39, 1.6, 0.15, 11, 3.5], [40, 0.4, -0.95, 8, 3]]) {
      c.save(); c.translate(x, y); c.rotate(r); solid(c, `M0 0 C${l * 0.25} ${-w} ${l * 0.7} ${-w * 0.8} ${l} 0 C${l * 0.7} ${w * 0.6} ${l * 0.25} ${w * 0.7} 0 0Z`, GOLD, -w, w, { hi: 0.7, lo: 0.3, w: 1.3, sh: 0.7 }); c.restore();
    }
    c.restore();
  }
  feather(c, circle(0.4, F0 + 18.2, 15.4), ink, 0.42, 6);
  medal(c, 0, F0 + 17, 16);
  c.restore();
}
/** กลีบบัวชมพูปลายแหลม ขอบสว่าง โคนเข้ม — กลางโคน (x, y) */
function petal(c, x, y, w, h) {
  const d = (k) => `M${x - (w / 2) * k * 0.8} ${y} C${x - w * 0.72 * k} ${y - h * 0.46} ${x - w * 0.3 * k} ${y - h * 0.74} ${x} ${y - h * (0.4 + 0.6 * k)} C${x + w * 0.3 * k} ${y - h * 0.74} ${x + w * 0.72 * k} ${y - h * 0.46} ${x + (w / 2) * k * 0.8} ${y}Z`;
  feather(c, d(1), (a) => `rgba(168,34,84,${a})`, 0.46, Math.min(3.4, w * 0.2), 4);
  P(c, d(1), G(c, 0, y - h, 0, y, '#FFE3E6', '#FFBCC9', '#FA93AB'));
  P(c, d(0.74), G(c, 0, y - h * 0.9, 0, y, '#FFC3CF', '#FB97AE', '#EC6C8D'));
}
/** ตราเหรียญทองอุ้งเท้าชมพู */
function medal(c, x, y, r) {
  E(c, x, y, r, r, G(c, x - r, y - r, x + r, y + r, '#FFE994', '#F9C13E', '#D98C20'));
  E(c, x, y, r * 0.86, r * 0.86, G(c, x - r, y - r, x + r, y + r, '#EFA92E', '#FFD35C', '#FFE99C'));
  E(c, x, y, r * 0.76, r * 0.76, '#D9912E'); E(c, x, y + r * 0.03, r * 0.73, r * 0.73, G(c, 0, y - r, 0, y + r, '#FBE3C8', '#FFF9EC', '#FFFDF6'));
  paw(c, x, y + r * 0.03, r * 0.052, '#F58DA4'); c.save(); c.globalAlpha = 0.5; paw(c, x - r * 0.012, y + r * 0.005, r * 0.047, '#FFB3C2'); c.restore();
}

// ── ศาลา (พิกเซลแบบ) ──────────────────────────────────────────
/** กระเบื้องเกล็ดปลา: แถวล่างวาดก่อน แถวบนซ้อนทับ · cols = [สีแถวบน, กลาง, ล่าง] */
function scales(c, p, x0, x1, y0, y1, rows, tw, cols) {
  inside(c, p, () => {
    const rh = (y1 - y0) / rows;
    c.fillStyle = cols[2]; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (let r = rows - 1; r >= 0; r--) {
      const y = y0 + r * rh, h = rh * 1.3, q = new Path2D();
      for (let x = x0 - tw + (r % 2 ? tw / 2 : 0); x < x1 + tw; x += tw) q.roundRect(x + 0.35, y - rh * 0.4, tw - 0.7, h + rh * 0.24, [0, 0, tw * 0.46, tw * 0.46]);
      c.save(); c.translate(0, 2.6); c.fillStyle = 'rgba(88,24,118,.36)'; c.fill(q); c.restore();
      const m = cols[Math.min(2, Math.floor((r / rows) * 3))]; c.fillStyle = m; c.fill(q);
      c.save(); c.clip(q); c.fillStyle = G(c, 0, y, 0, y + rh * 1.15, 'rgba(92,28,124,.30)', [0.45, 'rgba(92,28,124,0)'], white(0.24)); c.fillRect(x0 - tw, y - rh * 0.3, x1 - x0 + tw * 2, rh * 1.6);
      // เกล็ดบางแผ่นสว่าง/เข้มกว่าเพื่อน + แววแสงมุมบนซ้าย
      for (let i = 0, x = x0 - tw + (r % 2 ? tw / 2 : 0); x < x1 + tw; x += tw, i++) { const t = (i * 5 + r * 3) % 7; if (t === 1) { c.fillStyle = white(0.13); c.fillRect(x, y, tw, h); } else if (t === 4) { c.fillStyle = 'rgba(90,24,120,.09)'; c.fillRect(x, y, tw, h); } }
      c.restore();
    }
  });
}
/** ใบระกาทองเรียงตามขอบเอียง a → b (n ใบ · ปลายใบชี้ขึ้นตามทางลาด) */
function flames(c, ax, ay, bx, by, n, s) {
  const r = Math.atan2(by - ay, bx - ax);
  for (let i = n - 1; i >= 0; i--) {
    const u = (i + 0.5) / n; c.save(); c.translate(ax + (bx - ax) * u, ay + (by - ay) * u); c.rotate(r); c.scale(s, s);
    solid(c, 'M-8.6 4 C-9.6 -5 -4.6 -10 3.4 -16.4 C5 -9 9.4 -5 8.4 4Z', ['#FFEFAE', '#FBCF55', '#EDA730'], -16, 4, { hi: 0.55, lo: 0.3, w: 2.2, sh: 0.8 });
    c.restore();
  }
}
/**
 * ตัวไม้ทองชิ้นเดียวตลอดเส้น: คาน/ปั้นลมที่ปลายงอนขึ้นเป็นหางหงส์ (ไม่มีรอยต่อ — ผู้ใช้ 24 ธ.ค. "เก็บรายละเอียด")
 *   d = รูปทั้งชิ้น · hi = ขอบบน/ขอบในของหางหงส์ (รับแสง) · lo = ขอบล่าง/ขอบนอก (เงา)
 *   on = ผืนหลังคาที่เงาตกใส่ (ไม่ให้เงาเลยไปบนท้องฟ้า) · คืนรูปไว้ลงลายต่อ
 */
function limb(c, d, hi, lo, { w = 4, fill = '#FBC945', on = null } = {}) {
  const p = new Path2D(d), amber = (a) => `rgba(196,112,16,${a})`, pale = (a) => `rgba(255,240,180,${a})`;
  if (on) inside(c, on, () => { c.translate(0.6, 1.6); feather(c, lo, plum, 0.5, w * 3, 7); });
  c.fillStyle = fill; c.fill(p);
  inside(c, p, () => {
    feather(c, lo, amber, 0.5, w * 4.4, 9); feather(c, hi, pale, 0.8, w * 4, 8);
    c.save(); c.lineJoin = c.lineCap = 'round'; P(c, lo, null, amber(0.34), w * 1.5); P(c, hi, null, 'rgba(255,250,226,.82)', w * 1.5); c.restore();
  });
  return p;
}
/** คานทอง (เชิงชาย/สันหลังคา) */
const goldBar = (c, x, y, w, h, r = 3) => solid(c, box(x, y, w, h, r), GOLD, y, y + h, { hi: 0.85, lo: 0.42, w: 4 });

function roof(c) {
  const cx = SALA.ox;
  // ── ใต้ชายคา: คานไม้
  c.fillStyle = G(c, 0, 258, 0, 288, '#8E4E22', '#B06A33', '#C47D40'); c.fillRect(682, 256, 618, 17); c.fillRect(812, 270, 358, 9);
  for (const [x, w] of [[812, 2], [900, 2], [1082, 2]]) { c.fillStyle = 'rgba(80,36,8,.3)'; c.fillRect(x, 262, w, 16); }
  // ── หลังคาชั้นล่าง
  const low = new Path2D('M724 196 H1258 L1330 250 H652Z');
  scales(c, low, 650, 1332, 198, 250, 4, 19.5, ['#A355BE', '#B263CA', '#BE70D2']);
  inside(c, low, () => { fall(c, 650, 196, 684, 24, 0.42, plum); });
  pair(c, () => {
    solid(c, 'M650 240 C648 230 651 224 656.6 222 C662 224 665.6 230 663.4 240Z', GOLD, 222, 240, { hi: 0.6, lo: 0.2, w: 2 });
    limb(c, 'M732 197 L669 246 L660 254 C642 254 627 243 621 228 C614 210 618 194 630 185 C635.4 181 641.4 184.6 640 190.4 C638.6 195.6 632.4 201 632.6 210.6 C633 224 642 233.6 654 234.6 C660 235 665.4 232.4 670 229 L714 197Z',
      'M640 190.4 C638.6 195.6 632.4 201 632.6 210.6 C633 224 642 233.6 654 234.6 C660 235 665.4 232.4 670 229 L714 197', 'M734 197 L669 246 L660 254 C642 254 627 243 621 228 C614 210 618 194 630 185',
      { w: 3.2, on: low, fill: G(c, 722, 198, 668, 240, '#FFEBC0', '#FFDD92', '#FBC945') });
    // กระจังครีมบนเชิงชาย
    for (const x of [714, 736, 752, 790]) P(c, `M${x - 7} 248 C${x - 7} 243 ${x - 2} 240 ${x} 235 C${x + 2} 240 ${x + 7} 243 ${x + 7} 248Z`, G(c, 0, 235, 0, 248, '#FFF3CC', '#FFC765'));
  });
  goldBar(c, 647, 246, 688, 18, 5);
  // ── หลังคาชั้นบน
  const up = new Path2D('M798 116 H1184 L1266 190 H716Z');
  scales(c, up, 714, 1268, 117, 190, 4, 20.5, ['#AE5BC6', '#D585D6', '#C670CE']);
  inside(c, up, () => { c.fillStyle = G(c, 0, 116, 0, 190, 'rgba(120,40,150,.24)', [0.3, 'rgba(255,190,240,0)'], [0.62, 'rgba(255,190,240,.24)'], 'rgba(120,40,150,.12)'); c.fillRect(714, 116, 556, 76); fall(c, 780, 116, 430, 13, 0.36, plum); });
  pair(c, () => {
    flames(c, 727, 163.6, 774, 123.8, 4, 0.74);
  });
  goldBar(c, 709, 187, 564, 13, 3); fall(c, 727, 200, 528, 7, 0.3, plum);
  pair(c, () => limb(c, 'M808 118 L729 188 L722 195.4 C713 198.6 704 195.4 698 187 C689.6 175 690 159 696 146 C700 136.6 705.6 129.4 709.6 126 C714 122.6 718.6 126.4 716.4 131.6 C713 139.4 706.6 146.6 707.2 156.4 C707.8 164 713.6 169.4 721 168.4 L787 112Z',
    'M716.4 131.6 C713 139.4 706.6 146.6 707.2 156.4 C707.8 164 713.6 169.4 721 168.4 L787 112', 'M809 117 L729 188 L722 195.4 C713 198.6 704 195.4 698 187 C689.6 175 690 159 696 146 C700 136.6 705.6 129.4 709.6 126', { w: 3.6, on: up }));
  // สันหลังคา: คานเดียวกับหางหงส์คู่บน + ปุ่มม้วนที่หัวคาน
  pair(c, () => {
    const ridge = limb(c, 'M985 103 H815 C802 102.4 789.6 95.6 781 84.4 C772.6 73 771.6 60 776.2 48.4 C778.8 42 774.6 37.8 770 41.4 C759.4 50 755.6 64 757.4 76.6 C759 88 764 96.6 770.6 101.4 C767.4 108 770 117.4 779 119 H985Z',
      'M985 103 H815 C802 102.4 789.6 95.6 781 84.4 C772.6 73 771.6 60 776.2 48.4', 'M985 119 H779 C770 117.4 767.4 108 770.6 101.4 C764 96.6 759 88 757.4 76.6 C755.6 64 759.4 50 770 41.4', { w: 4, on: up });
    inside(c, ridge, () => { feather(c, 'M768 102 C778 98.6 788 101 791 107.4 C793 112 791 117 787 120', (a) => `rgba(180,98,14,${a})`, 0.62, 4.2, 6); P(c, 'M774.4 105.8 C779 103.6 784 104.6 786.6 108', null, 'rgba(255,248,214,.8)', 1.8); });
  });
  // ── มุขหน้า: กันสาดเล็กใต้จั่ว
  const porch = new Path2D('M846 218 H1136 L1166 244 H816Z');
  inside(c, low, () => feather(c, 'M844 212 L812 246 M1138 212 L1170 246', plum, 0.4, 22));
  scales(c, porch, 814, 1168, 218, 244, 2, 21, ['#AC5CC8', '#BE6CD0', '#C978D6']);
  inside(c, porch, () => fall(c, 814, 218, 356, 11, 0.42, plum));
  pair(c, () => {
    limb(c, 'M856 218 L826 244 L818 248 C808 246 801 239 800 231 C799.4 224.6 801.6 220 805 219.6 C809 219.4 808.6 223.6 809.6 227 C811 231.4 815.4 232.6 819 230.4 L838 216Z',
      'M808.6 222 C808.8 224 809.2 225.6 809.6 227 C811 231.4 815.4 232.6 819 230.4 L838 216', 'M857 217 L826 244 L818 248 C808 246 801 239 800 231 C799.4 224.6 801.6 220 805 219.6', { w: 2.4, on: low, fill: G(c, 846, 218, 820, 238, '#FFEBC0', '#FFDD92', '#FBC945') });
    for (const x of [851, 873, 895, 917, 939, 961]) P(c, `M${x - 7.4} 243 C${x - 7} 237 ${x - 2} 235 ${x} 229.6 C${x + 2} 235 ${x + 7} 237 ${x + 7.4} 243Z`, G(c, 0, 230, 0, 243, '#FFF7D6', '#FFCB6E'));
  });
  // ดอกบัวครีมกลางกันสาด
  for (const [r, l] of [[-1.05, 11], [1.05, 11], [-0.5, 14], [0.5, 14], [0, 17]]) { c.save(); c.translate(cx, 243); c.rotate(r); P(c, `M0 2 C-5.4 -3 -4 ${-l * 0.7} 0 ${-l} C4 ${-l * 0.7} 5.4 -3 0 2Z`, G(c, 0, -l, 0, 0, '#FFFBE6', '#FFD27A')); c.restore(); }
  goldBar(c, 810, 241, 362, 18, 5);
  P(c, `M${cx - 9} 246 H${cx + 9} L${cx} 254Z`, 'rgba(204,126,24,.45)');
  // ── จั่ว
  const tri = new Path2D(`M${cx} 60 L1132 211 H850Z`);
  c.fillStyle = G(c, 0, 70, 0, 211, '#8B3E92', '#A14BA2', '#C166B6'); c.fill(tri);
  inside(c, tri, () => {
    feather(c, `M842 216 L${cx} 60 L1140 216`, plum, 0.62, 62, 14);
    pair(c, scroll);
  });
  // ดอกบัวเหนือเหรียญ
  for (const [r, l, w] of [[-1.05, 24, 5.6], [1.05, 24, 5.6], [0, 34, 8]]) { c.save(); c.translate(cx, 128); c.rotate(r); const q = solid(c, `M0 3 C${-w * 1.3} ${-l * 0.2} ${-w} ${-l * 0.62} 0 ${-l} C${w} ${-l * 0.62} ${w * 1.3} ${-l * 0.2} 0 3Z`, ['#FFFBE8', '#FFEBBE', '#F9CB7C'], -l, 3, { hi: 0.5, lo: 0.2, w: 2.4, sh: 1.6 }); inside(c, q, () => P(c, `M0 ${-l * 0.8} V0`, null, 'rgba(224,150,60,.4)', 1.6)); c.restore(); }
  goldBar(c, 846, 207, 290, 14, 3);
  // ใบระกา → ตัวลำยอง → หางหงส์ปลายจั่ว
  const roofs = new Path2D(); roofs.addPath(low); roofs.addPath(up);
  pair(c, () => {
    flames(c, 851, 200, 981, 58.4, 11, 0.86);
    limb(c, `M${cx} 48 L${cx} 72 L862 213 C854 221.6 843 224.4 832 222 C819 219 811 207 811 194 C811 183 815 174.4 819.2 169.8 C822.2 166.6 826 169 825 173.6 C823.4 183 826 199 837 204.4 C841 206.4 844.4 207 847 205.4Z`,
      `M825 173.6 C823.4 183 826 199 837 204.4 C841 206.4 844.4 207 847 205.4 L${cx} 48`, `M${cx} 72 L862 213 C854 221.6 843 224.4 832 222 C819 219 811 207 811 194 C811 183 815 174.4 819.2 169.8`, { w: 4.2, on: roofs });
  });
  solid(c, `M${cx - 5} 71 Q${cx} 68 ${cx + 5} 71 C${cx + 4} 77 ${cx + 1.6} 81 ${cx} 85 C${cx - 1.6} 81 ${cx - 4} 77 ${cx - 5} 71Z`, GOLD, 70, 85, { hi: 0.4, lo: 0.3, w: 1.8 });
  // ช่อฟ้ายอดดอกบัวตูม
  for (const d of [-1, 1]) { c.save(); c.translate(cx, 54); c.scale(d, 1); solid(c, 'M2 2 C10 2 19 -4 18.4 -18 C11 -16 4 -8 2 2Z', GOLD, -18, 3, { hi: 0.6, lo: 0.35, w: 2.6 }); c.restore(); }
  const bud = solid(c, `M${cx} 9 C${cx + 5} 18 ${cx + 12} 26 ${cx + 12} 38 C${cx + 12} 48 ${cx + 6} 54 ${cx} 55 C${cx - 6} 54 ${cx - 12} 48 ${cx - 12} 38 C${cx - 12} 26 ${cx - 5} 18 ${cx} 9Z`, GOLD_X, 0, 0, { hi: 0, lo: 0, across: [cx - 12, cx + 12] });
  inside(c, bud, () => { P(c, `M${cx} 14 V54`, null, 'rgba(206,126,24,.34)', 2); E(c, cx - 4, 34, 2.4, 9, white(0.6), 0.12); });
  feather(c, circle(cx, 171.6, 34), plum, 0.55, 15);
  medal(c, cx, 169, 36);
}
/** ลายกนกครีมในจั่วครึ่งซ้าย (ปลายทุกใบเกาะก้าน) */
function scroll(c) {
  c.lineCap = 'round';
  for (const [col, dy, a] of [[plum(0.32), 2, 1], ['#FFE3A4', 0, 1]]) {
    c.save(); c.translate(0, dy); c.globalAlpha = a;
    P(c, 'M960 200 C940 204 926 200 925 189 C924 180 935 176 940 183 C942 187 939 190 935 189', null, col, 4.4);
    P(c, 'M926 196 C908 203 902 186 914 178 C926 170 940 176 947 190', null, col, 4.2);
    P(c, 'M908 192 C900 198 892 198 886 196', null, col, 3.6);
    P(c, 'M938 178 C935 166 939 152 954 140', null, col, 2.6);
    c.restore();
  }
  for (const [x, y, r, l, w] of [[890, 197, 3.05, 18, 4.8], [900, 194, -2.15, 13, 3.8], [912, 182, -2.5, 16, 4.4], [920, 177, -1.95, 19, 4.8], [930, 175, -1.5, 22, 5], [940, 180, -1.05, 18, 4.4], [948, 146, -2.2, 17, 4.6], [954, 140, -0.62, 15, 4.2], [952, 198, 0.12, 13, 3.6]]) {
    c.save(); c.translate(x, y); c.rotate(r); solid(c, `M-1 0 C${l * 0.2} ${-w} ${l * 0.66} ${-w} ${l} 0 C${l * 0.66} ${w * 0.8} ${l * 0.2} ${w * 0.8} -1 0Z`, ['#FFFBE6', '#FFEFC6', '#F8CF8A'], -w, w, { hi: 0.4, lo: 0.2, w: 1.8, sh: 1.4 }); c.restore();
  }
}

/** หัวเสากลีบบัวชมพู + คอทอง + บล็อกไม้ + คันทวยโค้ง — x กลางเสา · arms = มีคันทวยข้างไหน */
function capital(c, x, arms, k = 1) {
  c.save(); c.beginPath(); c.rect(x - 60, 264, 120, 80); c.clip(); c.lineCap = 'round';
  for (const d of arms) {
    const p = `M${x + d * 13} 303 C${x + d * 30} 300 ${x + d * 40} 288 ${x + d * 39} 262`;
    P(c, p, null, '#D98E24', 9.6); P(c, p, null, '#F8C544', 7); c.save(); c.translate(-1, -1.4); P(c, p, null, 'rgba(255,240,176,.75)', 2.2); c.restore();
  }
  solid(c, box(x - 13.5, 258, 27, 22, 1), ['#A8622C', '#D08A48', '#C47C3C', '#97541F'], 0, 0, { hi: 0, lo: 0, across: [x - 13, x + 13] }); fall(c, x - 13.5, 262, 27, 9, 0.4);
  solid(c, `M${x - 21} 277 H${x + 21} L${x + 15} 289 H${x - 15}Z`, GOLD, 277, 289, { hi: 0.7, lo: 0.4, w: 3 });
  if (k) for (const [dx, h, w, r] of [[-7, 23, 13, -0.2], [7, 23, 13, 0.2], [-13, 21, 13, -0.5], [13, 21, 13, 0.5], [0, 26, 16, 0]]) { c.save(); c.translate(x + dx * 0.72, 308); c.rotate(r); petal(c, 0, 0, w, h); c.restore(); }
  c.restore();
}
/** เสาครีม: x กลาง · w กว้าง · y1 = พื้น */
function column(c, x, w, y1, arms, back = false) {
  const a = [x - w / 2, x + w / 2];
  solid(c, box(a[0], 300, w, y1 - 300, 0), back ? ['#E8CFC2', '#F6E3D5', '#EED6C8', '#D9B8AC'] : ['#F2D9CA', '#FFF8EC', '#FFFCF4', '#FBE8D8', '#E6C2B2'], 0, 0, { hi: 0, lo: 0, across: a });
  c.fillStyle = G(c, 0, y1 - 120, 0, y1, 'rgba(240,170,176,0)', 'rgba(240,164,172,.26)'); c.fillRect(a[0], y1 - 120, w, 120);
  fall(c, a[0], 306, w, back ? 60 : 34, back ? 0.3 : 0.26);
  if (back) { solid(c, box(x - w / 2 - 3, 302, w + 6, 8, 2), GOLD, 302, 310, { hi: 0.4, lo: 0.4, w: 2 }); }
  capital(c, x, arms, !back);
  if (!back) solid(c, box(x - w / 2 - 5, 304, w + 10, 7, 3.4), ['#FFD2DA', '#F794AA', '#E56F8C'], 304, 311, { hi: 0.6, lo: 0.3, w: 2.2 });
  const s = back ? 0.84 : 1, bw = (w + 14) * s;
  solid(c, box(x - w / 2 - 3, y1 - 24 * s, w + 6, 8, 3.4), ['#FFD2DA', '#F794AA', '#E56F8C'], y1 - 24 * s, y1 - 24 * s + 8, { hi: 0.6, lo: 0.3, w: 2.2 });
  solid(c, box(x - bw / 2, y1 - 17 * s, bw, 18 * s, 3), GOLD, y1 - 17 * s, y1 + s, { hi: 0.85, lo: 0.45, w: 3.4 });
  if (back) { c.fillStyle = 'rgba(96,44,40,.12)'; c.fillRect(x - bw / 2, y1 - 24, bw, 25); }
}

/** ม้านั่งไม้แกะสลักหลังดอกบัว (นั่งได้ — bench3 ใน layout.js) */
function bench(c) {
  const X = SALA.ox, wood = (d, y0, y1, o) => solid(c, d, ['#F0B66A', '#DB9548', '#BC7632'], y0, y1, { hi: 0.5, lo: 0.32, w: 3.4, ...o }), dark = ['#C98440', '#AD6A2E', '#8D5020'];
  // ขาหลัง + พนัก
  for (const d of [-1, 1]) solid(c, box(X + d * 76 - 5, 452, 10, 36, 1), dark, 452, 488, { hi: 0.2, lo: 0.2, w: 2 });
  wood(box(X - 88, 418, 176, 11, 2), 418, 429); wood(box(X - 88, 434, 176, 10, 2), 434, 444);
  for (const x of [-80, 0, 80]) wood(box(X + x - 6, 402, 12, 48, 1), 402, 450, { sh: 1.4 });
  const crest = wood(`M${X - 92} 408 C${X - 95} 396 ${X - 84} 392 ${X - 76} 393 C${X - 58} 393 ${X - 44} 386 ${X - 24} 382 C${X - 18} 381 ${X - 15} 372 ${X} 372 C${X + 15} 372 ${X + 18} 381 ${X + 24} 382 C${X + 44} 386 ${X + 58} 393 ${X + 76} 393 C${X + 84} 392 ${X + 95} 396 ${X + 92} 408 C${X + 90} 414 ${X + 84} 413 ${X + 80} 411 H${X - 80} C${X - 84} 413 ${X - 90} 414 ${X - 92} 408Z`, 372, 412, { sh: 2 });
  inside(c, crest, () => { P(c, `M${X - 76} 402 C${X - 50} 402 ${X - 34} 394 ${X - 22} 391 M${X + 76} 402 C${X + 50} 402 ${X + 34} 394 ${X + 22} 391`, null, 'rgba(120,62,20,.3)', 2.4); });
  for (const d of [-1, 1]) P(c, `M${X + d * 24} 402 C${X + d * 32} 394 ${X + d * 42} 396 ${X + d * 46} 402 C${X + d * 40} 400 ${X + d * 34} 404 ${X + d * 24} 402Z`, 'rgba(255,214,130,.8)');
  for (const [r, l] of [[-1.25, 13], [1.25, 13], [-0.66, 16], [0.66, 16], [0, 19]]) { c.save(); c.translate(X, 404); c.rotate(r); solid(c, `M0 2 C-6 -4 -5 ${-l * 0.72} 0 ${-l} C5 ${-l * 0.72} 6 -4 0 2Z`, ['#FFF3B8', '#FFD468', '#EFA632'], -l, 2, { hi: 0.5, lo: 0.3, w: 2, sh: 0.8 }); c.restore(); }
  // ที่นั่ง
  fall(c, X - 84, 441, 168, 8, 0.2);
  wood(`M${X - 80} 445 H${X + 80} L${X + 94} 456 H${X - 94}Z`, 444, 458, { lo: 0.1 }); P(c, `M${X - 86} 450.6 H${X + 86}`, null, 'rgba(120,62,20,.34)', 1.6);
  wood(box(X - 97, 455, 194, 12, 3), 455, 467, { sh: 2 });
  // ขาหน้า + ที่วางแขน
  for (const d of [-1, 1]) {
    wood(box(X + d * 88 - 6.5, 465, 13, 30, 1.6), 465, 495, { hi: 0.2 });
    wood(box(X + d * 91 - 5, 430, 10, 28, 1.6), 430, 458, {});
    wood(`M${X + d * 82} 440 C${X + d * 82} 434 ${X + d * 84} 428 ${X + d * 92} 427 C${X + d * 100} 427 ${X + d * 101} 437 ${X + d * 95} 440 C${X + d * 91} 442 ${X + d * 86} 442 ${X + d * 82} 440Z`, 427, 442, { sh: 1.2 });
  }
}

/** ศาลาส่วนที่อยู่หลังน้อง: เสาหลัง ม้านั่ง หลังคา */
export function drawSalaBack(c) {
  art(c, () => {
    const by = SALA.oy + (DECK_Y + 2 - SALA.eave) / SALA.k;
    pair(c, () => column(c, 765, 20, by, [1], true));
    bench(c);
    roof(c);
    // ระฆังทองหยดน้ำมุมชายคา
    pair(c, () => { P(c, 'M686 262 V276', null, '#E5A032', 6); solid(c, 'M686 270 C694 274 696 284 690 289 C688 291 688 294 686 295 C684 294 684 291 682 289 C676 284 678 274 686 270Z', GOLD_X, 0, 0, { hi: 0, lo: 0, across: [677, 695] }); });
  });
}
/** เสาหน้า (ทับตัวน้อง — เดินลอดใต้ศาลาแล้วผ่านหลังเสา) */
export function drawSalaFront(c) {
  art(c, () => {
    const by = SALA.oy + (F0 - 9 - SALA.eave) / SALA.k;
    pair(c, () => { column(c, SALA.ox + SALA.posts[0] / SALA.k, 26, by, [-1]); column(c, SALA.ox + SALA.posts[1] / SALA.k, 26, by, [1]); });
  });
}
/** เงาทึบรูปเสาหน้า (ผู้เรียกปรับความจาง) — ทาสีกลางคืนให้เสาที่อยู่หน้าน้อง */
export function drawSalaFrontNight(c) { drawSalaFront(c); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#292065'; c.fillRect(-200, 0, 400, H); c.globalCompositeOperation = 'source-over'; }

/** โคมทองกลมพู่ชมพู (สด — แกว่งเบา ๆ อยู่หลังน้อง) · lit = ความสว่างกลางคืน 0..1 */
export function drawLanterns(c, t, lit) {
  const [dx, dy] = SALA.lamp;
  for (const d of [-1, 1]) {
    const ay = SALA.eave + 3, sw = Math.sin(t * 0.032 + d) * 0.045;
    c.save(); c.translate(d * dx, ay); c.rotate(sw); c.translate(0, dy - 3); c.scale(0.44, 0.44);
    c.fillStyle = '#DE9A2C'; c.fillRect(-1.6, -86, 3.2, 40); E(c, 0, -57, 4.6, 5.4, '#F5BB3C'); E(c, 0, -46, 6.4, 6, '#F9C848');
    const g = c.createRadialGradient(0, 2, 6, 0, 2, 74); g.addColorStop(0, `rgba(255,226,130,${0.34 + 0.3 * lit})`); g.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 2, 74, 0, TAU); c.fill();
    solid(c, 'M0 -34 C20 -34 31 -18 31 0 C31 18 20 34 0 34 C-20 34 -31 18 -31 0 C-31 -18 -20 -34 0 -34Z', ['#F0B23C', '#FFDC7A', '#FFF0B4', '#FFDA74', '#E9A436'], 0, 0, { hi: 0, lo: 0, across: [-31, 31] });
    const w = c.createRadialGradient(0, 4, 2, 0, 4, 28); w.addColorStop(0, white(0.75)); w.addColorStop(1, white(0)); c.fillStyle = w; c.beginPath(); c.arc(0, 4, 28, 0, TAU); c.fill();
    P(c, 'M0 -34 V34 M-6 -34 C-21 -18 -21 18 -6 34 M6 -34 C21 -18 21 18 6 34', null, 'rgba(222,148,50,.5)', 2);
    for (const [y, ww, h] of [[-41, 34, 10], [31, 32, 10]]) solid(c, box(-ww / 2, y, ww, h, 4), GOLD, y, y + h, { hi: 0.8, lo: 0.4, w: 3 });
    solid(c, box(-6, 40, 12, 7, 3), GOLD, 40, 47, { hi: 0.6, lo: 0.3, w: 2 });
    solid(c, 'M-6 46 H6 C12 56 10 66 0 73 C-10 66 -12 56 -6 46Z', ['#FFB4C4', '#F57F9C', '#E05F82'], 46, 73, { hi: 0.6, lo: 0.3, w: 3 });
    c.restore();
  }
}
