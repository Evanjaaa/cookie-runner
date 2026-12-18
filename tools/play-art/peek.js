// tools/play-art/peek.js — ห้องสนามเด็กเล่นของเกม "จ๊ะเอ๋เจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 · แบบ: ห้องชมพูพาสเทล ที่ซ่อน 6 จุด)
// พู่กันชุดเดียวกับครัว/ห้องน้ำ (ทรงอวบ ลงแสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-play-art.mjs peek
//   room()   ห้องทั้งผืน 2400×1250 รวมที่ซ่อนทุกจุด (ภาพตอนไม่มีน้อง)
//   fronts() ส่วนหน้าของที่ซ่อนแต่ละจุด (วาดทับตัวน้องตอนโผล่) — ช่องที่น้องโผล่เจาะโปร่ง
// ⚠ ตำแหน่ง/ขนาดทั้งหมดมาจาก src/town/play/peek-layout.js (ตัวเกมใช้ชุดเดียวกัน)
import { THEMES } from '../level-bg/paint.js';
import { SPOTS, ROOM, FLOOR, ART_K } from '../../src/town/play/peek-layout.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, P, rr, el, vol, shadow, paw, heart, star5, catWindow, curtain, cloud, yarn, fish } = K;
const WHITE = '#FFFFFF', PLUM = '#8A5FC2';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const soft = (c, px, a, col, fn) => { c.save(); c.filter = `blur(${px}px)`; c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = col; fn(c); c.restore(); };
const S = Object.fromEntries(SPOTS.map((s) => [s.id, s]));
/** เงาตกพื้นนุ่ม ๆ */
const drop = (c, x, y, rx, ry, a = 0.3) => shadow(c, x, y, rx, ry, a);
/** เจาะช่อง (ลบเนื้อภาพในทรง p) */
const cut = (c, p) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(p); c.restore(); };
/** ทรงช่องของจุดหนึ่ง (ตรงกับ clip ใน peek-layout.js) */
export function holePath(spot) {
  const k = spot.clip;
  if (k.ellipse) return el(k.ellipse.cx, k.ellipse.cy, k.ellipse.rx, k.ellipse.ry);
  if (k.arch) { const { cx, base, hw, top } = k.arch; return P((p) => { p.moveTo(cx - hw, base); p.lineTo(cx - hw, top + hw); p.arc(cx, top + hw, hw, Math.PI, 0); p.lineTo(cx + hw, base); p.closePath(); }); }
  const [x0, y0, x1, y1] = k.rect; return rr(x0, y0, x1 - x0, y1 - y0, 4);
}

// ══ เต็นท์แมว ══
function tentShape(cx, base) {
  return P((p) => { p.moveTo(cx - 214, base + 8); p.quadraticCurveTo(cx - 120, base - 160, cx - 14, base - 372); p.quadraticCurveTo(cx, base - 392, cx + 14, base - 372); p.quadraticCurveTo(cx + 120, base - 160, cx + 214, base + 8); p.quadraticCurveTo(cx, base + 24, cx - 214, base + 8); });
}
function tent(c, front) {
  const { cx, base, hw, top } = S.tent.clip.arch, body = tentShape(cx, base);
  if (!front) {
    drop(c, cx + 10, base + 14, 240, 26, 0.32);
    // เสาไม้สองต้นไขว้ยื่นพ้นยอด
    for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(cx - sg * 46, base - 330); p.lineTo(cx + sg * 64, base - 452); p.quadraticCurveTo(cx + sg * 74, base - 462, cx + sg * 80, base - 450); p.lineTo(cx - sg * 30, base - 322); p.closePath(); }), [cx - 60, base - 462, 140, 140], '#E7B98E', { b: 4, dark: '#B5794E' });
  }
  c.save(); vol(c, body, [cx - 214, base - 392, 428, 410], '#FFF4E4', { b: 14, dark: '#C98D9E', lo: 0.32 });
  c.clip(body);
  // ลายผ้า: ดาว + จุดชมพูอ่อน · เงาจีบสองข้างประตู
  const r = rng(31); for (let i = 0; i < 46; i++) { const x = cx - 200 + r() * 400, y = base - 360 + r() * 360; if (i % 3) { c.fillStyle = rgba('#FFB9CF', 0.5); c.beginPath(); c.arc(x, y, 5 + r() * 4, 0, TAU); c.fill(); } else { c.fillStyle = rgba('#FFD98F', 0.75); c.fill(star5(x, y, 9 + r() * 4, r())); } }
  for (const sg of [-1, 1]) soft(c, 16, 0.3, '#B9768E', (g) => { g.lineWidth = 30; g.beginPath(); g.moveTo(cx + sg * 30, base - 360); g.quadraticCurveTo(cx + sg * 110, base - 150, cx + sg * 150, base + 10); g.stroke(); });
  soft(c, 24, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(cx - 92, base - 150, 34, 140, 0.45, 0, TAU); g.fill(); });
  c.restore();
  const door = holePath(S.tent);
  if (!front) {
    // ข้างในประตู: เงาลึกม่วง + เบาะนอนกลม
    c.save(); c.fillStyle = vgrad(c, top, base, [[0, '#7E5BA6'], [0.7, '#A07CC2'], [1, '#B894D2']]); c.fill(door); c.clip(door);
    soft(c, 14, 0.6, '#55357E', (g) => { g.lineWidth = 34; g.stroke(door); });
    vol(c, el(cx + 6, base - 18, 92, 38), [cx - 86, base - 56, 184, 76], '#D4C1F2', { b: 8 });
    vol(c, el(cx + 6, base - 30, 64, 20), [cx - 58, base - 50, 128, 40], '#E8DCFB', { b: 6, hi: 0.4 });
    c.restore();
  } else cut(c, door);
  // ปีกประตูผ้า: รวบสองข้างด้วยโบว์ (ทับขอบช่อง น้องดูเหมือนอยู่ในเต็นท์จริง)
  for (const sg of [-1, 1]) {
    const flap = P((p) => { p.moveTo(cx + sg * (hw - 22), top + 26); p.quadraticCurveTo(cx + sg * (hw + 8), top + 90, cx + sg * (hw + 4), top + 150); p.quadraticCurveTo(cx + sg * (hw + 22), base - 70, cx + sg * (hw + 44), base + 6); p.lineTo(cx + sg * (hw + 6), base + 4); p.quadraticCurveTo(cx + sg * (hw - 12), base - 80, cx + sg * (hw - 22), top + 26); });
    vol(c, flap, [cx + sg * hw - 30, top + 20, 60, base - top], '#FFE7EF', { b: 6, dark: '#C98D9E' });
    vol(c, heart(cx + sg * (hw + 8), top + 158, 16), [cx + sg * (hw + 8) - 18, top + 142, 36, 32], '#FF9FC2', { b: 3 });
  }
  vol(c, P((p) => { p.moveTo(cx - 22, base - 376); p.quadraticCurveTo(cx, base - 410, cx + 22, base - 376); p.quadraticCurveTo(cx, base - 360, cx - 22, base - 376); }), [cx - 24, base - 404, 48, 40], '#F2C99C', { b: 3, dark: '#B5794E' });
}

// ══ ถ้วยยักษ์ลายอุ้งเท้า ══
function cup(c, front) {
  const { x, lip } = S.cup, ry = 46, rx = 196, base = 640;
  const bodyP = P((p) => { p.moveTo(x - rx, lip); p.bezierCurveTo(x - rx + 4, lip + 150, x - 150, base - 10, x - 96, base - 2); p.lineTo(x + 96, base - 2); p.bezierCurveTo(x + 150, base - 10, x + rx - 4, lip + 150, x + rx, lip); p.ellipse(x, lip, rx, ry, 0, 0, Math.PI, false); p.closePath(); });
  if (!front) {
    drop(c, x + 10, base + 16, 268, 30, 0.32);
    vol(c, el(x, base + 6, 250, 40), [x - 250, base - 34, 500, 80], '#FFE7F0', { b: 8 });
    vol(c, el(x, base - 2, 176, 24), [x - 176, base - 26, 352, 48], '#FFD3E3', { b: 5, hi: 0.4 });
    // หูถ้วย
    const ring = P((p) => { p.ellipse(x - rx - 14, lip + 104, 70, 82, 0, 0, TAU); p.ellipse(x - rx - 14, lip + 104, 40, 52, 0, 0, TAU); });
    c.save(); vol(c, ring, [x - rx - 84, lip + 22, 140, 164], '#FFC2D7', { b: 7 }); c.restore();
  }
  vol(c, bodyP, [x - rx, lip - ry, rx * 2, base - lip + ry], '#FFC7DA', { b: 16, dark: '#D2509A', lo: 0.3 });
  c.save(); c.clip(bodyP);
  soft(c, 26, 0.6, WHITE, (g) => { g.beginPath(); g.ellipse(x - 110, lip + 90, 30, 90, -0.2, 0, TAU); g.fill(); });
  paw(c, x + 14, lip + 136, 3.2, '#FFF4F8', 0.95);
  soft(c, 18, 0.35, '#C25A90', (g) => { g.beginPath(); g.ellipse(x + 160, lip + 120, 40, 130, 0.1, 0, TAU); g.fill(); });
  c.restore();
  if (!front) {
    // ข้างในถ้วย (ส่วนหลัง)
    const inner = el(x, lip, rx - 14, ry - 10);
    c.save(); c.fillStyle = vgrad(c, lip - ry, lip + ry, [[0, '#B8577F'], [1, '#E992B7']]); c.fill(inner); c.clip(inner); soft(c, 10, 0.6, '#7E2E5E', (g) => { g.lineWidth = 22; g.beginPath(); g.ellipse(x, lip - 8, rx - 10, ry - 4, 0, Math.PI, TAU); g.stroke(); }); c.restore();
  }
  // ขอบปากถ้วย: ครึ่งหลัง (วาดกับห้อง) · ครึ่งหน้า (ทับน้อง)
  c.save(); c.lineCap = 'round';
  const arc = (a0, a1, col, w, dy = 0) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, lip + dy, rx - 6, ry - 6, 0, a0, a1); c.stroke(); };
  if (!front) { arc(Math.PI, TAU, '#FFE3EE', 16); arc(Math.PI * 1.1, Math.PI * 1.6, 'rgba(255,255,255,.9)', 5, -3); }
  arc(0, Math.PI, '#FFF0F6', 17); arc(0.2, 1.2, 'rgba(255,255,255,.95)', 5, -2); arc(1.6, 2.8, 'rgba(210,80,150,.25)', 5, 5);
  c.restore();
}

// ══ คอนโดแมวมีช่อง ══
function condo(c, front) {
  const { cx, cy, rx, ry } = S.condo.clip.ellipse, x0 = cx - 152, x1 = cx + 152, y0 = 318, y1 = 610;
  const box = P((p) => { p.moveTo(x0, y1); p.lineTo(x0, y0 + 60); p.bezierCurveTo(x0, y0 - 6, x0 + 60, y0 - 26, cx, y0 - 26); p.bezierCurveTo(x1 - 60, y0 - 26, x1, y0 - 6, x1, y0 + 60); p.lineTo(x1, y1); p.closePath(); for (const sg of [-1, 1]) { p.moveTo(cx + sg * 118, y0 + 8); p.lineTo(cx + sg * 132, y0 - 66); p.quadraticCurveTo(cx + sg * 134, y0 - 80, cx + sg * 120, y0 - 74); p.lineTo(cx + sg * 64, y0 - 22); p.closePath(); } });
  if (!front) {
    drop(c, cx + 14, y1 + 18, 240, 26, 0.34);
    // เสาเชือกขึ้นไปเบาะบนสุด + ฐานกว้าง
    const post = (px, a, b) => { const q = rr(px - 22, a, 44, b - a, 9); vol(c, q, [px - 22, a, 44, b - a], '#F4D9B6', { b: 7, dark: '#B57A8C' }); c.save(); c.clip(q); c.strokeStyle = 'rgba(190,130,120,.32)'; c.lineWidth = 3; for (let v = a - 10; v < b + 10; v += 11) { c.beginPath(); c.moveTo(px - 24, v); c.quadraticCurveTo(px, v + 8, px + 24, v); c.stroke(); } c.restore(); };
    post(cx + 60, 120, y0 - 10); post(cx - 214, 360, y1);
    const pad = (px, py, w, h, col) => { soft(c, 6, 0.3, '#7A4FB6', (g) => g.fill(rr(px - w / 2 + 12, py + h - 6, w - 24, 16, 8))); vol(c, rr(px - w / 2, py, w, h, h / 2), [px - w / 2, py, w, h], col, { b: 7 }); };
    pad(cx - 214, 344, 150, 30, '#E8D3F6');
    // เบาะบนสุด
    vol(c, P((p) => { p.moveTo(cx - 90, 128); p.quadraticCurveTo(cx + 60, 96, cx + 210, 128); p.quadraticCurveTo(cx + 222, 164, cx + 196, 176); p.lineTo(cx - 76, 176); p.quadraticCurveTo(cx - 102, 164, cx - 90, 128); }), [cx - 100, 100, 320, 80], '#FFE6C4', { b: 8, dark: '#D99A6A' });
    vol(c, el(cx + 60, 132, 120, 22), [cx - 60, 110, 240, 44], '#E3B5EA', { b: 6 });
    vol(c, rr(x0 - 26, y1 - 6, x1 - x0 + 52, 30, 15), [x0 - 26, y1 - 6, x1 - x0 + 52, 30], '#F6D9B6', { b: 6, dark: '#B57A8C' });
  }
  vol(c, box, [x0, y0 - 80, x1 - x0, y1 - y0 + 80], '#F7DCC0', { b: 14, dark: '#C68A78', lo: 0.32 });
  c.save(); c.clip(box);
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(cx + sg * 110, y0 - 8); p.lineTo(cx + sg * 122, y0 - 54); p.quadraticCurveTo(cx + sg * 122, y0 - 62, cx + sg * 114, y0 - 58); p.lineTo(cx + sg * 80, y0 - 22); p.closePath(); }), [cx + sg * 100 - 24, y0 - 62, 48, 56], '#FFC2D8', { b: 4, hi: 0.3 });
  soft(c, 22, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(x0 + 40, y0 + 120, 22, 110, 0, 0, TAU); g.fill(); });
  // หน้าต่างกลมเล็กด้านขวา
  const win = el(x1 - 50, y0 + 70, 20, 30); c.fillStyle = '#9E6E86'; c.fill(win); soft(c, 5, 0.6, '#5A2E4E', (g) => { g.lineWidth = 9; g.stroke(win); });
  c.restore();
  const hole = holePath(S.condo);
  if (!front) {
    c.save(); c.fillStyle = vgrad(c, cy - ry, cy + ry, [[0, '#5E3A52'], [1, '#8E5E70']]); c.fill(hole); c.clip(hole); soft(c, 10, 0.7, '#2E1630', (g) => { g.lineWidth = 30; g.save(); g.translate(0, -10); g.stroke(hole); g.restore(); }); c.restore();
  } else cut(c, hole);
  // ขอบช่องนูน (ทับขอบตัวน้อง)
  c.save(); c.lineWidth = 16; c.strokeStyle = '#FFE9D2'; c.stroke(el(cx, cy, rx + 6, ry + 6)); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(cx, cy, rx + 8, ry + 8, 0, Math.PI * 1.05, Math.PI * 1.6); c.stroke(); c.strokeStyle = 'rgba(176,110,110,.35)'; c.beginPath(); c.ellipse(cx, cy, rx + 3, ry + 3, 0, 0.1, Math.PI * 0.9); c.stroke(); c.restore();
}

// ══ กล่องกระดาษ ══
function box(c, front) {
  const x = S.box.x, L = x - 176, R = x + 170, top = 706, base = 934, back = 652, sd = 54;
  const flapC = '#E9BC8E', faceC = '#F4CB9C', sideC = '#DCA878', inC = '#B98560';
  if (!front) {
    drop(c, x + 30, base + 10, 250, 26, 0.34);
    // ฝาหลังตั้งขึ้น + ผนังในกล่อง
    vol(c, P((p) => { p.moveTo(L + sd, back); p.lineTo(L + sd + 10, back - 96); p.lineTo(R + sd - 12, back - 104); p.lineTo(R + sd, back); p.closePath(); }), [L + sd, back - 104, R - L, 104], flapC, { b: 7, dark: '#A86A48' });
    c.fillStyle = vgrad(c, back, top + 40, [[0, '#A87452'], [1, inC]]); c.fill(P((p) => { p.moveTo(L, top); p.lineTo(L + sd, back); p.lineTo(R + sd, back); p.lineTo(R, top); p.closePath(); }));
    soft(c, 10, 0.5, '#6E4230', (g) => { g.lineWidth = 24; g.beginPath(); g.moveTo(L + sd, back + 6); g.lineTo(R + sd, back + 6); g.stroke(); });
  }
  // ฝาซ้าย/ขวาบานออก
  vol(c, P((p) => { p.moveTo(L, top); p.lineTo(L + 6, top - 92); p.lineTo(L + sd + 4, back - 100); p.lineTo(L + sd, back); p.closePath(); }), [L, back - 100, sd + 10, 150], mix(flapC, WHITE, 0.08), { b: 6, dark: '#A86A48' });
  // หน้ากล่อง + ข้างกล่อง
  vol(c, P((p) => { p.moveTo(R, top); p.lineTo(R + sd, back); p.lineTo(R + sd, base - 40); p.lineTo(R, base); p.closePath(); }), [R, back, sd, base - back], sideC, { b: 6, dark: '#8E5A3E' });
  vol(c, P((p) => { p.moveTo(R, top); p.lineTo(R + sd, back); p.lineTo(R + sd + 40, back - 50); p.lineTo(R + 38, top - 62); p.closePath(); }), [R, back - 50, sd + 40, 110], flapC, { b: 6, dark: '#A86A48' });
  const face = rr(L, top, R - L, base - top, 8);
  vol(c, face, [L, top, R - L, base - top], faceC, { b: 10, dark: '#A86A48', lo: 0.3 });
  c.save(); c.clip(face);
  c.fillStyle = 'rgba(176,118,80,.22)'; c.fillRect(L, top + 44, R - L, 7);
  paw(c, x + 10, top + 142, 3.6, '#A86A48', 0.6);
  c.font = '700 20px Mali, sans-serif'; c.fillStyle = 'rgba(150,96,66,.45)'; c.fillText('FRAGILE', R - 108, base - 24);
  soft(c, 20, 0.45, WHITE, (g) => { g.beginPath(); g.ellipse(L + 40, top + 100, 20, 80, 0, 0, TAU); g.fill(); });
  c.restore();
  // ขอบปากกล่องด้านหน้า (น้องเกาะตรงนี้)
  vol(c, rr(L - 6, top - 8, R - L + 12, 18, 7), [L - 6, top - 8, R - L + 12, 18], mix(faceC, WHITE, 0.2), { b: 4, dark: '#A86A48' });
}

// ══ ตะกร้านอน + ผ้าห่มลายอุ้งเท้า ══
function basket(c, front) {
  const { x, lip } = S.basket, rx = 222, ry = 56, base = 992;
  if (!front) {
    drop(c, x + 10, base + 6, 280, 26, 0.34);
    const inner = el(x, lip, rx - 22, ry - 14);
    c.save(); c.fillStyle = vgrad(c, lip - ry, lip + ry, [[0, '#9C6A4E'], [1, '#D9A37A']]); c.fill(inner); c.clip(inner);
    for (let i = -10; i <= 10; i++) { c.strokeStyle = 'rgba(255,230,190,.25)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + i * 22, lip - ry); c.lineTo(x + i * 22 + 10, lip + ry); c.stroke(); }
    soft(c, 10, 0.6, '#5E3424', (g) => { g.lineWidth = 22; g.beginPath(); g.ellipse(x, lip - 6, rx - 18, ry - 8, 0, Math.PI, TAU); g.stroke(); });
    c.restore();
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#E7B68A'; c.lineWidth = 24; c.beginPath(); c.ellipse(x, lip, rx - 10, ry - 4, 0, Math.PI, TAU); c.stroke(); c.restore();
  }
  const bodyP = P((p) => { p.moveTo(x - rx, lip); p.bezierCurveTo(x - rx + 4, lip + 110, x - rx + 40, base, x - 120, base); p.lineTo(x + 120, base); p.bezierCurveTo(x + rx - 40, base, x + rx - 4, lip + 110, x + rx, lip); p.ellipse(x, lip, rx, ry, 0, 0, Math.PI, false); p.closePath(); });
  vol(c, bodyP, [x - rx, lip, rx * 2, base - lip], '#EDBE8E', { b: 12, dark: '#A0663E', lo: 0.32 });
  c.save(); c.clip(bodyP);   // ลายสาน
  for (let j = 0; j < 7; j++) for (let i = -11; i <= 11; i++) { const px = x + i * 22 + (j % 2 ? 11 : 0), py = lip + 30 + j * 22 + Math.cos(i / 10) * 6, k = (i + j) & 1; c.fillStyle = k ? 'rgba(255,240,210,.55)' : 'rgba(150,90,60,.2)'; c.beginPath(); c.ellipse(px, py, 12, 6, k ? 0.3 : -0.3, 0, TAU); c.fill(); }
  soft(c, 20, 0.4, '#7E4A2E', (g) => { g.beginPath(); g.ellipse(x + 170, lip + 90, 40, 90, 0, 0, TAU); g.fill(); });
  c.restore();
  // ขอบเปียหน้า
  c.save(); c.lineCap = 'round';
  for (const [col, w, dy] of [['#C88E5E', 28, 4], ['#F6CFA0', 24, 0], ['rgba(255,255,255,.6)', 6, -6]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x, lip + dy, rx - 8, ry - 4, 0, 0.02, Math.PI - 0.02); c.stroke(); }
  for (let i = 0; i < 16; i++) { const a = 0.12 + i * (Math.PI - 0.24) / 15; c.strokeStyle = 'rgba(160,100,62,.45)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x + Math.cos(a) * (rx - 8), lip + Math.sin(a) * (ry - 4), 9, 12, a + 0.6, 0, Math.PI); c.stroke(); }
  c.restore();
  // ผ้าห่มชมพูพาดขอบหน้าขวา
  const bl = P((p) => { p.moveTo(x - 10, lip + ry - 6); p.quadraticCurveTo(x + 90, lip + ry + 2, x + 214, lip + 6); p.quadraticCurveTo(x + 248, lip + 90, x + 236, base - 20); p.quadraticCurveTo(x + 170, base + 6, x + 96, base - 16); p.quadraticCurveTo(x + 40, lip + 150, x - 10, lip + ry - 6); });
  vol(c, bl, [x - 10, lip, 260, base - lip], '#FFC8DA', { b: 10 });
  c.save(); c.clip(bl); for (const [px, py, r] of [[x + 70, lip + 100, 0.2], [x + 150, lip + 70, -0.3], [x + 190, lip + 150, 0.1], [x + 120, base - 50, -0.2], [x + 40, lip + 70, 0.4]]) paw(c, px, py, 1.6, WHITE, 0.85, r);
  soft(c, 12, 0.35, '#C25A90', (g) => { g.lineWidth = 16; g.beginPath(); g.moveTo(x + 60, lip + 60); g.quadraticCurveTo(x + 110, lip + 120, x + 120, base - 10); g.stroke(); }); c.restore();
}

// ══ อุโมงค์ลายจุด ══
function tunnel(c, front) {
  const { cx, cy, rx, ry } = S.tunnel.clip.ellipse, ex = cx + 290, ey = cy - 30, base = S.tunnel.lip;
  const body = P((p) => { p.moveTo(cx, cy - ry - 14); p.bezierCurveTo(cx + 120, cy - ry - 30, ex - 40, ey - ry - 6, ex, ey - ry + 6); p.ellipse(ex, ey, 66, ry - 6, 0, -Math.PI / 2, Math.PI / 2); p.bezierCurveTo(ex - 40, base + 4, cx + 120, base + 10, cx, base + 6); p.closePath(); });
  if (!front) drop(c, cx + 150, base + 8, 260, 22, 0.32);
  vol(c, body, [cx, ey - ry - 30, ex - cx + 66, base - ey + ry + 40], '#D6B6F2', { b: 16, dark: '#7C55B8', lo: 0.32 });
  c.save(); c.clip(body);
  for (let i = 1; i < 6; i++) { const k = i / 6, x = cx + (ex - cx) * k, h = ry + 12 - 16 * k; soft(c, 6, 0.32, '#6E46AA', (g) => { g.lineWidth = 9; g.beginPath(); g.ellipse(x, cy - 30 * k, 40, h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }); soft(c, 5, 0.5, WHITE, (g) => { g.lineWidth = 6; g.beginPath(); g.ellipse(x - 12, cy - 30 * k, 40, h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }); }
  const r = rng(77); for (let i = 0; i < 26; i++) { const k = r(), x = cx + 30 + (ex - cx - 20) * k, y = cy - 30 * k + (r() * 2 - 1) * (ry - 20); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x, y, 16 - 5 * k, 18 - 5 * k, 0, 0, TAU); c.fill(); }
  soft(c, 26, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(cx + 140, cy - ry + 20, 120, 22, -0.08, 0, TAU); g.fill(); });
  c.restore();
  const hole = holePath(S.tunnel);
  if (!front) {
    c.save(); c.fillStyle = '#4E2E78'; c.fill(hole); c.clip(hole);
    const g = c.createRadialGradient(cx + 34, cy - 10, 10, cx, cy, rx * 1.1); g.addColorStop(0, '#B897E2'); g.addColorStop(0.35, '#7F5BB4'); g.addColorStop(1, '#3E2266'); c.fillStyle = g; c.fill(hole);
    c.restore();
  } else cut(c, hole);
  // ขอบปากอุโมงค์: ห่วงนูน
  c.save(); for (const [col, w, d] of [['#9F78D8', 24, 0], ['#E7D6FB', 18, -2], ['rgba(255,255,255,.85)', 5, -8]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(cx + d * 0.3, cy + d * 0.2, rx + 10, ry + 10, 0, d < -4 ? Math.PI * 1.05 : 0, d < -4 ? Math.PI * 1.55 : TAU); c.stroke(); } c.restore();
}
const DRAW = { tent, cup, condo, box, basket, tunnel };

// ══ ห้อง ══
function daySky(c, { x, y, w, h, R }) {
  c.fillStyle = vgrad(c, y - h, y, [[0, '#9ED6F6'], [0.55, '#C9EBFB'], [1, '#EAF8FD']]); c.fillRect(x - R - 10, y - h - 10, w + 20, h + 20);
  const pal = ['#C9E3F6', '#E2F1FB', '#F4FAFE', '#FFFFFF', '#FFFFFF'];
  cloud(c, rng(5), x - R * 0.5, y - h * 0.62, 210, 70, pal, { alpha: 0.95 }); cloud(c, rng(9), x + R * 0.55, y - h * 0.48, 180, 60, pal, { alpha: 0.9 });
  // พุ่มไม้เขียวนอกหน้าต่าง
  for (const [bx, r, col] of [[x - R * 0.8, 90, '#9ED7A4'], [x - R * 0.25, 70, '#B6E3B2'], [x + R * 0.3, 96, '#9ED7A4'], [x + R * 0.85, 80, '#B6E3B2'], [x - R * 0.55, 60, '#C6EBC0'], [x + R * 0.6, 56, '#C6EBC0']]) vol(c, el(bx, y - 20, r, r * 0.8), [bx - r, y - 20 - r, r * 2, r * 1.6], col, { b: 10, dark: '#5E9E7A' });
  vol(c, rr(x - R - 10, y - 46, w + 20, 60, 10), [x - R, y - 46, w, 60], '#F7E3D2', { b: 6 });
}
/** ต้นไม้ห้อยกระถาง */
function hanging(c, x, y, len, flip = 1) {
  c.save(); c.strokeStyle = 'rgba(176,128,110,.8)'; c.lineWidth = 3; for (const d of [-26, 0, 26]) { c.beginPath(); c.moveTo(x, y - len); c.lineTo(x + d, y - 4); c.stroke(); } c.restore();
  const r = rng(x | 0);
  for (let i = 0; i < 9; i++) { const sx = x + (i - 4) * 12 * flip, L = 60 + r() * 140; c.save(); c.strokeStyle = '#6FAE7E'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, y + 10); c.quadraticCurveTo(sx + (r() - 0.5) * 40, y + L * 0.5, sx + (r() - 0.5) * 30, y + L); c.stroke(); c.restore(); for (let j = 1; j <= 5; j++) { const ly = y + 10 + (L / 5) * j, lx = sx + Math.sin(j * 1.7 + i) * 12; vol(c, el(lx, ly, 13, 9, j % 2 ? 0.6 : -0.6), [lx - 13, ly - 9, 26, 18], j % 2 ? '#8FCB98' : '#A8DDAA', { b: 3, dark: '#4E8A6A' }); } }
  vol(c, P((p) => { p.moveTo(x - 44, y - 6); p.lineTo(x + 44, y - 6); p.quadraticCurveTo(x + 40, y + 40, x + 24, y + 44); p.lineTo(x - 24, y + 44); p.quadraticCurveTo(x - 40, y + 40, x - 44, y - 6); }), [x - 44, y - 6, 88, 50], '#F9C3D7', { b: 5 });
  vol(c, rr(x - 48, y - 12, 96, 14, 7), [x - 48, y - 12, 96, 14], '#FFDDE9', { b: 3 });
}
/** ธงราวสามเหลี่ยม */
function bunting(c, x0, x1, y, sag) {
  const N = 16, pt = (k) => [x0 + (x1 - x0) * k, y + sag * 4 * k * (1 - k)];
  c.save(); c.strokeStyle = 'rgba(176,120,150,.7)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 40; i++) { const q = pt(i / 40); if (i) c.lineTo(...q); else c.moveTo(...q); } c.stroke(); c.restore();
  for (let i = 0; i < N; i++) { const [a, ay] = pt((i + 0.1) / N), [b, by] = pt((i + 0.9) / N), mx = (a + b) / 2, my = (ay + by) / 2 + 52; vol(c, P((p) => { p.moveTo(a, ay); p.lineTo(b, by); p.quadraticCurveTo(mx + 6, my - 10, mx, my); p.quadraticCurveTo(mx - 6, my - 10, a, ay); }), [a, ay, b - a, 54], ['#FFC2D6', '#FFF1E0', '#D9C6F6', '#C6EAF0'][i % 4], { b: 3, hi: 0.4 }); }
}
function wall(c) {
  const H = ROOM.h;
  c.fillStyle = vgrad(c, -ROOM.fy, FLOOR, [[0, '#F7D2E2'], [0.6, '#FADCE7'], [1, '#FCE6EE']]); c.fillRect(-ROOM.fx, -ROOM.fy, ROOM.w, FLOOR + ROOM.fy + 10);
  // ลายผนังจุดอุ้งเท้าจาง ๆ
  for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) paw(c, -ROOM.fx + 70 + i * 160 + (j % 2) * 80, -ROOM.fy + 70 + j * 120, 1.2, '#FFFFFF', 0.35, (i % 3 - 1) * 0.3);
  // บัวผนังล่าง
  const y0 = 418; c.fillStyle = vgrad(c, y0, FLOOR, [[0, '#F9CFDE'], [1, '#F4BED2']]); c.fillRect(-ROOM.fx, y0, ROOM.w, FLOOR - y0 + 4);
  for (let i = -3; i < 14; i++) { const px = i * 150 - 30; vol(c, rr(px, y0 + 36, 124, FLOOR - y0 - 64, 14), [px, y0 + 36, 124, FLOOR - y0 - 64], '#FCDDE8', { b: 5, lo: 0.25 }); }
  vol(c, rr(-ROOM.fx, y0 - 12, ROOM.w, 24, 12), [-ROOM.fx, y0 - 12, ROOM.w, 24], '#FFEFF5', { b: 5, lo: 0.3 });
  vol(c, rr(-ROOM.fx, FLOOR - 22, ROOM.w, 26, 6), [-ROOM.fx, FLOOR - 22, ROOM.w, 26], '#FFF3F7', { b: 4, lo: 0.3 });
  // พื้นไม้
  c.fillStyle = vgrad(c, FLOOR, H, [[0, '#F2C9B2'], [1, '#EAB69C']]); c.fillRect(-ROOM.fx, FLOOR + 4, ROOM.w, H);
  for (let j = 0; j < 9; j++) { const y = FLOOR + 10 + j * j * 7 + j * 22, hh = 24 + j * 14; c.fillStyle = 'rgba(190,112,96,.16)'; c.fillRect(-ROOM.fx, y, ROOM.w, 2.5); c.fillStyle = 'rgba(255,240,226,.3)'; c.fillRect(-ROOM.fx, y + 3, ROOM.w, 2); for (let i = 0; i < 7; i++) { const x = -ROOM.fx + ((i * 397 + j * 211) % ROOM.w); c.fillStyle = 'rgba(190,112,96,.12)'; c.fillRect(x, y, 2.5, hh); } }
  soft(c, 40, 0.5, '#FFF4E8', (g) => { g.beginPath(); g.ellipse(880, FLOOR + 80, 700, 60, 0, 0, TAU); g.fill(); });
}
function rug(c) {
  const cx = 880, cy = 860, rx = 840, ry = 190;
  drop(c, cx, cy + 14, rx, ry * 0.9, 0.22);
  c.save(); const n = 90; c.fillStyle = '#FFEFF4'; c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, w = 1 + Math.sin(i * 7.3) * 0.004 + (i % 2) * 0.012; c.lineTo(cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w); } c.fill();
  const inner = el(cx, cy, rx - 46, ry - 22); c.fillStyle = vgrad(c, cy - ry, cy + ry, [[0, '#FFE7EF'], [1, '#FFD8E6']]); c.fill(inner); c.clip(inner);
  const r = rng(12); for (let i = 0; i < 36; i++) { const a = r() * TAU, k = Math.sqrt(r()) * 0.92, x = cx + Math.cos(a) * (rx - 60) * k, y = cy + Math.sin(a) * (ry - 30) * k; paw(c, x, y, 2 * (0.75 + (y - cy + ry) / ry * 0.25), '#FFBCD2', 0.7, (r() - 0.5) * 0.8); }
  soft(c, 30, 0.6, WHITE, (g) => { g.beginPath(); g.ellipse(cx - 160, cy - 80, 460, 50, -0.04, 0, TAU); g.fill(); });
  c.restore();
  // ขอบขนนุ่ม
  c.save(); for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, x = cx + Math.cos(a) * (rx - 22), y = cy + Math.sin(a) * (ry - 10); c.fillStyle = i % 2 ? '#FFFFFF' : '#FFF2F7'; c.beginPath(); c.arc(x, y, 13, 0, TAU); c.fill(); } c.restore();
}
function mouse(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); drop(c, 0, 4, 70, 10, 0.26);
  c.save(); c.strokeStyle = '#F4A9BE'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(56, -16); c.bezierCurveTo(110, -10, 100, 30, 150, 16); c.stroke(); c.restore();
  vol(c, P((p) => { p.moveTo(-70, -10); p.bezierCurveTo(-60, -56, 40, -64, 62, -14); p.quadraticCurveTo(64, 4, 40, 4); p.lineTo(-52, 4); p.quadraticCurveTo(-74, 2, -70, -10); }), [-70, -60, 134, 64], '#FFF6F2', { b: 8, dark: '#C9A0B0' });
  for (const [ex, ey, r] of [[-30, -52, 20], [-2, -58, 22]]) { vol(c, el(ex, ey, r, r), [ex - r, ey - r, r * 2, r * 2], '#FFE9EE', { b: 4 }); c.fillStyle = '#FFBFD0'; c.beginPath(); c.arc(ex, ey, r * 0.55, 0, TAU); c.fill(); }
  c.fillStyle = '#5E3A52'; c.beginPath(); c.arc(-50, -24, 5, 0, TAU); c.fill(); c.fillStyle = '#FF8FB0'; c.beginPath(); c.arc(-71, -12, 6, 0, TAU); c.fill();
  c.restore();
}
function ball(c, x, y, r, col) { drop(c, x + 6, y - 2, r, r * 0.18, 0.28); vol(c, el(x, y - r, r, r), [x - r, y - 2 * r, 2 * r, 2 * r], col, { b: r * 0.14 }); c.save(); c.clip(el(x, y - r, r, r)); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = r * 0.12; c.beginPath(); c.ellipse(x, y - r, r * 0.4, r * 1.1, 0.5, 0, TAU); c.stroke(); c.restore(); }

export function room() {
  const [cv, c] = cvs(ROOM.w, ROOM.h); c.translate(ROOM.fx, ROOM.fy);
  wall(c);
  catWindow(c, 880, 404, 560, 470, true, daySky);
  curtain(c, 880 - 320, -60, 420, 160, -1, '#F7E6F8'); curtain(c, 880 + 320, -60, 420, 160, 1, '#F7E6F8');
  bunting(c, -300, 2060, -96, 60);
  hanging(c, 120, 10, 230); hanging(c, 1660, 26, 250, -1);
  K.frameArt(c, 560, 240, 120, 144, [[0, '#FFF6FA'], [1, '#FFE7F1']], (g) => paw(g, 560, 246, 2.6, '#FFB7CF', 0.9));
  K.frameArt(c, 1196, 224, 100, 120, [[0, '#F2FBFF'], [1, '#E3F2FB']], (g) => { g.fillStyle = '#FFD98F'; g.fill(star5(1196, 226, 26)); });
  ball(c, 1730, 640, 92, '#FFE2A2');
  rug(c);
  for (const s of SPOTS.filter((q) => q.back)) DRAW[s.id](c, false);
  yarn(c, 1720, 1020, 60, '#FFC0D4', -1);
  for (const s of SPOTS.filter((q) => !q.back)) DRAW[s.id](c, false);
  yarn(c, 150, 1028, 64, '#D3C2F2', 1);
  fish(c, 620, 1000, 0.9, '#A9C9F2', 0.1);
  mouse(c, 1110, 1010, 0.9);
  return cv;
}
/** ส่วนหน้าของที่ซ่อน → [{ id, cv }] (กรอบตาม front ใน peek-layout.js) */
export function fronts() {
  return SPOTS.map((s) => {
    const [x, y, w, h] = s.front, [cv, c] = cvs(Math.round(w * ART_K), Math.round(h * ART_K));
    c.scale(ART_K, ART_K); c.translate(-x, -y); DRAW[s.id](c, true);
    return cv;
  });
}
