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

// ══ เต็นท์แมว ══ (รอบ 7: ผ้าสองแผงมีตะเข็บ · ลายดาว/หัวใจเรียงแถวตามทรงกรวย · ชายลูกไม้ · ประตูผ้ารวบโบว์ · พู่ห้อยเหนือประตู · ธงบนเสา)
function tentShape(cx, base) {
  return P((p) => { p.moveTo(cx - 214, base + 8); p.quadraticCurveTo(cx - 120, base - 160, cx - 14, base - 372); p.quadraticCurveTo(cx, base - 392, cx + 14, base - 372); p.quadraticCurveTo(cx + 120, base - 160, cx + 214, base + 8); p.quadraticCurveTo(cx, base + 24, cx - 214, base + 8); });
}
function tent(c, front) {
  const { cx, base, hw, top } = S.tent.clip.arch, body = tentShape(cx, base), ax = cx, ay = base - 380;
  const half = (y) => 214 * Math.min(1, Math.max(0, (y - ay) / (base + 8 - ay))) ** 0.9;   // ครึ่งความกว้างกรวยที่ระดับ y
  if (!front) {
    drop(c, cx + 10, base + 14, 250, 26, 0.32);
    // เสาไม้สองต้นไขว้ยื่นพ้นยอด (มน มีแสงตามแนวไม้) + ธงชมพูบนเสาขวา
    c.save(); c.lineCap = 'round';
    for (const sg of [-1, 1]) { const x0 = cx - sg * 40, y0 = base - 320, x1 = cx + sg * 70, y1 = base - 458;
      c.strokeStyle = '#B98053'; c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      c.strokeStyle = '#E6B888'; c.lineWidth = 11; c.beginPath(); c.moveTo(x0 - 1, y0 - 1); c.lineTo(x1 - 1, y1 - 1); c.stroke();
      c.strokeStyle = 'rgba(255,240,220,.8)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x0 - 3, y0 - 3); c.lineTo(x1 - 3, y1 - 3); c.stroke(); }
    c.restore();
    const fx = cx + 70, fy = base - 458;
    vol(c, P((p) => { p.moveTo(fx - 2, fy + 4); p.quadraticCurveTo(fx + 30, fy + 2, fx + 58, fy + 16); p.quadraticCurveTo(fx + 30, fy + 26, fx + 4, fy + 40); p.closePath(); }), [fx, fy, 60, 40], '#FF9EC4', { b: 4, hi: 0.5 });
  }
  c.save(); vol(c, body, [cx - 214, base - 392, 428, 410], '#FFF4E6', { b: 14, dark: '#C98D9E', lo: 0.3 });
  c.clip(body);
  // แผงขวาอยู่ในเงา · ตะเข็บผ้าจากยอดลงชาย
  soft(c, 26, 0.16, '#B26F8C', (g) => g.fill(P((p) => { p.moveTo(ax + 4, ay); p.lineTo(cx + 240, base + 30); p.lineTo(cx + 40, base + 30); p.closePath(); })));
  for (const k of [-0.62, -0.3, 0.3, 0.62]) { c.strokeStyle = 'rgba(214,160,176,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay + 10); c.quadraticCurveTo(ax + k * 120, base - 160, ax + k * 214, base + 14); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax + 2, ay + 12); c.quadraticCurveTo(ax + k * 120 + 3, base - 160, ax + k * 214 + 3, base + 14); c.stroke(); }
  // ลายดาวทอง/หัวใจชมพูเรียงแถวตามทรงกรวย (แถวสลับฟันปลา)
  for (let j = 0, y = ay + 70; y < base - 20; j++, y += 44) {
    const w = half(y) - 16, n = Math.max(1, Math.round((w * 2) / 50));
    for (let i = 0; i <= n; i++) { const x = cx - w + (w * 2 * (i + (j % 2 ? 0.5 : 0))) / n; if (Math.abs(x - cx) > w) continue;
      if ((i + j) % 2) vol(c, heart(x, y, 7), [x - 10, y - 8, 20, 16], '#FFAFCB', { b: 2, hi: 0.4 }); else { c.fillStyle = '#FFD98F'; c.fill(star5(x, y, 8, -Math.PI / 2)); } }
  }
  soft(c, 24, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(cx - 96, base - 150, 30, 140, 0.45, 0, TAU); g.fill(); });
  // ชายลูกไม้ + แถบชมพูรอบฐาน
  c.lineCap = 'round'; c.strokeStyle = '#FFC4D8'; c.lineWidth = 20; c.beginPath(); c.moveTo(cx - 214, base - 6); c.quadraticCurveTo(cx, base + 12, cx + 214, base - 6); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx - 214, base - 13); c.quadraticCurveTo(cx, base + 5, cx + 214, base - 13); c.stroke();
  c.restore();
  for (let i = 0; i <= 20; i++) { const k = i / 20, x = cx - 214 + 428 * k, y = base + 2 + 18 * 4 * k * (1 - k) * 0.5; c.fillStyle = WHITE; c.beginPath(); c.arc(x, y + 6, 10, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(255,190,210,.8)'; c.beginPath(); c.arc(x, y + 8, 3, 0, TAU); c.fill(); }
  const door = holePath(S.tent);
  if (!front) {
    // ข้างในประตู: เงาลึกม่วง + เบาะนอนกลม + ไฟดาวดวงเล็ก
    c.save(); c.fillStyle = vgrad(c, top, base, [[0, '#7A57A2'], [0.7, '#9F7BC2'], [1, '#B894D2']]); c.fill(door); c.clip(door);
    soft(c, 14, 0.6, '#55357E', (g) => { g.lineWidth = 34; g.stroke(door); });
    for (let i = 0; i < 5; i++) { const x = cx - 60 + i * 30, y = top + 50 + Math.sin(i * 1.3) * 10; glow(c, x, y, 16, '#FFF0B8', 0.8); c.fillStyle = '#FFF4C8'; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
    vol(c, el(cx + 6, base - 18, 92, 38), [cx - 86, base - 56, 184, 76], '#D4C1F2', { b: 8 });
    vol(c, el(cx + 6, base - 30, 64, 20), [cx - 58, base - 50, 128, 40], '#E8DCFB', { b: 6, hi: 0.4 });
    c.restore();
  } else cut(c, door);
  // ปีกประตูผ้า: จีบนุ่ม รวบด้วยโบว์ชมพู
  for (const sg of [-1, 1]) {
    const flap = P((p) => { p.moveTo(cx + sg * (hw - 22), top + 26); p.quadraticCurveTo(cx + sg * (hw + 8), top + 90, cx + sg * (hw + 2), top + 150); p.quadraticCurveTo(cx + sg * (hw + 20), base - 70, cx + sg * (hw + 44), base + 6); p.lineTo(cx + sg * (hw + 4), base + 4); p.quadraticCurveTo(cx + sg * (hw - 12), base - 80, cx + sg * (hw - 22), top + 26); });
    vol(c, flap, [cx + sg * hw - 30, top + 20, 60, base - top], '#FFE4EE', { b: 6, dark: '#C98D9E' });
    c.save(); c.clip(flap); c.strokeStyle = 'rgba(201,141,158,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + sg * (hw - 8), top + 40); c.quadraticCurveTo(cx + sg * (hw + 6), top + 150, cx + sg * (hw + 22), base); c.stroke(); c.restore();
    const bx = cx + sg * (hw + 6), by = top + 156;
    for (const d of [-1, 1]) vol(c, el(bx + d * 15, by - 2, 15, 9, d * 0.5), [bx + d * 15 - 15, by - 11, 30, 18], '#FF8FB8', { b: 3, hi: 0.5 });
    for (const d of [-1, 1]) vol(c, P((p) => { p.moveTo(bx, by); p.lineTo(bx + d * 12, by + 26); p.lineTo(bx + d * 4, by + 22); p.closePath(); }), [bx - 12, by, 24, 26], '#FF7FAE', { b: 2 });
    vol(c, el(bx, by, 7, 7), [bx - 7, by - 7, 14, 14], '#FFB2CE', { b: 2, hi: 0.6 });
  }
  // พู่ปอมปอมห้อยเหนือประตู
  const g0 = top - 62, pts = [];
  c.save(); c.strokeStyle = 'rgba(190,130,150,.8)'; c.lineWidth = 2.5; c.beginPath();
  for (let i = 0; i <= 12; i++) { const k = i / 12, x = cx - 62 + 124 * k, y = g0 + 26 * 4 * k * (1 - k) * 0.6; pts.push([x, y]); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore();
  ['#FFB0CC', '#FFE29A', '#C7B3F2', '#A9E3E0', '#FFB0CC'].forEach((col, i) => { const [x, y] = pts[1 + i * 2.5 | 0]; vol(c, el(x, y + 9, 9, 9), [x - 9, y, 18, 18], col, { b: 2.5, hi: 0.6 }); });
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
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#F4C86E'; c.lineWidth = 7; c.beginPath(); c.ellipse(x, lip + 30, rx - 6, ry - 4, 0, 0.05, Math.PI - 0.05); c.stroke(); c.strokeStyle = 'rgba(255,250,220,.85)'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, lip + 28, rx - 8, ry - 5, 0, 0.5, 1.4); c.stroke(); c.restore();
  for (const [hx, hy, hs] of [[x - 92, lip + 120, 9], [x + 112, lip + 100, 8], [x - 60, lip + 196, 7], [x + 96, lip + 190, 7]]) vol(c, heart(hx, hy, hs), [hx - hs * 1.4, hy - hs, hs * 2.8, hs * 2], '#FFF0F6', { b: 2, hi: 0.4 });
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
    // ปอมปอมห้อยจากเบาะบนสุด (ของเล่นแมว)
    const tx = cx + 188; c.save(); c.strokeStyle = 'rgba(200,120,150,.85)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx, 172); c.quadraticCurveTo(tx + 8, 230, tx + 2, 282); c.stroke(); c.restore();
    vol(c, el(tx + 2, 296, 17, 17), [tx - 15, 279, 34, 34], '#FF9EC4', { b: 4, hi: 0.6 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(tx + 2 + Math.cos(a) * 12, 296 + Math.sin(a) * 12, 2.4, 0, TAU); c.fill(); }
  }
  vol(c, box, [x0, y0 - 80, x1 - x0, y1 - y0 + 80], '#F7DCC0', { b: 14, dark: '#C68A78', lo: 0.32 });
  c.save(); c.clip(box);
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(cx + sg * 110, y0 - 8); p.lineTo(cx + sg * 122, y0 - 54); p.quadraticCurveTo(cx + sg * 122, y0 - 62, cx + sg * 114, y0 - 58); p.lineTo(cx + sg * 80, y0 - 22); p.closePath(); }), [cx + sg * 100 - 24, y0 - 62, 48, 56], '#FFC2D8', { b: 4, hi: 0.3 });
  soft(c, 22, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(x0 + 40, y0 + 120, 22, 110, 0, 0, TAU); g.fill(); });
  // หน้าต่างกลมเล็กด้านขวา
  // ตะเข็บผ้าพรมรอบตัวคอนโด + เงาข้างขวา
  c.save(); c.setLineDash([9, 8]); c.lineCap = 'round'; c.strokeStyle = 'rgba(198,138,120,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 18, y1 - 14); c.lineTo(x0 + 18, y0 + 60); c.bezierCurveTo(x0 + 18, y0 + 6, x0 + 70, y0 - 8, cx, y0 - 8); c.bezierCurveTo(x1 - 70, y0 - 8, x1 - 18, y0 + 6, x1 - 18, y0 + 60); c.lineTo(x1 - 18, y1 - 14); c.stroke(); c.restore();
  soft(c, 22, 0.32, '#B0706A', (g) => { g.beginPath(); g.ellipse(x1 - 20, y0 + 150, 24, 150, 0, 0, TAU); g.fill(); });
  c.restore();
  const hole = holePath(S.condo);
  if (!front) {
    c.save(); c.fillStyle = vgrad(c, cy - ry, cy + ry, [[0, '#5E3A52'], [1, '#8E5E70']]); c.fill(hole); c.clip(hole); soft(c, 10, 0.7, '#2E1630', (g) => { g.lineWidth = 30; g.save(); g.translate(0, -10); g.stroke(hole); g.restore(); }); c.restore();
  } else cut(c, hole);
  // ขอบช่องนูน (ทับขอบตัวน้อง)
  c.save(); c.lineWidth = 16; c.strokeStyle = '#FFE9D2'; c.stroke(el(cx, cy, rx + 6, ry + 6)); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(cx, cy, rx + 8, ry + 8, 0, Math.PI * 1.05, Math.PI * 1.6); c.stroke(); c.strokeStyle = 'rgba(176,110,110,.35)'; c.beginPath(); c.ellipse(cx, cy, rx + 3, ry + 3, 0, 0.1, Math.PI * 0.9); c.stroke(); c.restore();
  // ป้ายหัวใจใต้ช่อง
  vol(c, rr(cx - 46, 552, 92, 34, 17), [cx - 46, 552, 92, 34], '#FFE3EC', { b: 4, dark: '#C98D9E' }); vol(c, heart(cx, 570, 10), [cx - 14, 560, 28, 22], '#FF8FB8', { b: 2, hi: 0.5 });
}

// ══ กล่องกระดาษ ══ (รอบ 7: มุมมองสามส่วนสี่ตรงกันทุกด้าน · ฝาสี่ฝาบานออกเห็นด้านในกระดาษอ่อนกว่า · ขอบลอนกระดาษ · เทปกาว · สติกเกอร์)
function box(c, front) {
  const x = S.box.x, L = x - 176, R = x + 170, top = 706, base = 934, back = 652, sd = 54;
  const inC = '#F1CDA2', outC = '#EDB989', faceC = '#F4CB9C', sideC = '#DDA574', edgeD = '#A86A48';
  /** ขอบลอนกระดาษตามเส้น a→b */
  const corr = (a, b) => { c.save(); c.strokeStyle = 'rgba(168,106,72,.55)'; c.lineWidth = 2.2; c.beginPath(); const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let i = 0; i <= n; i++) { const k = i / n, px = a[0] + (b[0] - a[0]) * k, py = a[1] + (b[1] - a[1]) * k + (i % 2 ? -2 : 2); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); c.restore(); };
  const flap = (pts, col, dark = edgeD, hi = 0.5) => { const p = P((q) => { q.moveTo(...pts[0]); pts.slice(1).forEach((v) => q.lineTo(...v)); q.closePath(); }); const xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]); vol(c, p, [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)], col, { b: 6, dark, hi }); return p; };
  if (!front) {
    drop(c, x + 34, base + 10, 256, 26, 0.34);
    // ฝาหลังเปิดเอนไปข้างหลัง (เห็นด้านใน) + ด้านในกล่อง
    flap([[L + sd, back], [L + sd + 22, back - 58], [R + sd + 14, back - 64], [R + sd, back]], inC);
    corr([L + sd + 22, back - 58], [R + sd + 14, back - 64]);
    const open = P((p) => { p.moveTo(L, top); p.lineTo(L + sd, back); p.lineTo(R + sd, back); p.lineTo(R, top); p.closePath(); });
    c.fillStyle = vgrad(c, back, top, [[0, '#8E5C3E'], [1, '#B7835C']]); c.fill(open);
    c.save(); c.clip(open);
    c.fillStyle = 'rgba(214,160,112,.55)'; c.fill(P((p) => { p.moveTo(L, top); p.lineTo(L + sd, back); p.lineTo(L + sd + 6, top + 20); p.closePath(); }));   // ผนังในซ้ายรับแสง
    soft(c, 10, 0.55, '#5E3622', (g) => { g.lineWidth = 22; g.beginPath(); g.moveTo(L + sd, back + 6); g.lineTo(R + sd, back + 6); g.stroke(); });
    c.restore();
  }
  // ฝาซ้ายบานออกซ้าย · ฝาขวาบานออกขวา (เห็นด้านในทั้งคู่)
  flap([[L, top], [L + sd, back], [L + sd - 96, back - 14], [L - 98, top - 16]], inC); corr([L + sd - 96, back - 14], [L - 98, top - 16]);
  // ข้างขวา
  vol(c, P((p) => { p.moveTo(R, top); p.lineTo(R + sd, back); p.lineTo(R + sd, base - 40); p.lineTo(R, base); p.closePath(); }), [R, back, sd, base - back], sideC, { b: 6, dark: '#8E5A3E' });
  flap([[R, top], [R + sd, back], [R + sd + 88, back - 18], [R + 86, top - 20]], inC); corr([R + sd + 88, back - 18], [R + 86, top - 20]);
  // หน้ากล่อง
  const face = rr(L, top, R - L, base - top, 6);
  vol(c, face, [L, top, R - L, base - top], faceC, { b: 10, dark: edgeD, lo: 0.3 });
  c.save(); c.clip(face);
  for (let i = 0; i < 26; i++) { c.fillStyle = 'rgba(190,130,90,.035)'; c.fillRect(L + 8 + i * 13.2, top, 2, base - top); }   // ลายลอนกระดาษจาง ๆ
  c.fillStyle = 'rgba(255,248,232,.55)'; c.fillRect(x - 34, top, 68, 58); c.fillStyle = 'rgba(214,170,120,.35)'; c.fillRect(x - 34, top + 56, 68, 3);   // เทปกาวหน้า
  paw(c, x - 18, top + 140, 3.4, '#B0714C', 0.55, -0.12);
  // ป้ายสติกเกอร์ "ระวังแตก": แก้ว + ลูกศร
  const sx = R - 92, sy = base - 76; vol(c, rr(sx, sy, 76, 56, 10), [sx, sy, 76, 56], '#FFF4E6', { b: 4, dark: '#C9946A', lo: 0.25 });
  c.strokeStyle = 'rgba(200,90,110,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(sx + 16, sy + 12); c.lineTo(sx + 32, sy + 12); c.quadraticCurveTo(sx + 32, sy + 30, sx + 24, sy + 30); c.quadraticCurveTo(sx + 16, sy + 30, sx + 16, sy + 12); c.moveTo(sx + 24, sy + 30); c.lineTo(sx + 24, sy + 44); c.moveTo(sx + 17, sy + 44); c.lineTo(sx + 31, sy + 44); c.stroke();
  for (const ax of [sx + 48, sx + 62]) { c.beginPath(); c.moveTo(ax, sy + 44); c.lineTo(ax, sy + 14); c.moveTo(ax - 6, sy + 21); c.lineTo(ax, sy + 13); c.lineTo(ax + 6, sy + 21); c.stroke(); }
  soft(c, 20, 0.45, WHITE, (g) => { g.beginPath(); g.ellipse(L + 36, top + 110, 18, 78, 0, 0, TAU); g.fill(); });
  soft(c, 18, 0.25, '#8E5A3E', (g) => { g.beginPath(); g.ellipse(R - 10, top + 120, 16, 120, 0, 0, TAU); g.fill(); });
  c.restore();
  // ฝาหน้าแง้มพับลงมานิด ๆ (น้องเกาะตรงนี้) + ขอบลอน
  flap([[L - 4, top - 6], [R + 4, top - 6], [R + 10, top + 30], [L - 10, top + 28]], mix(outC, WHITE, 0.15), edgeD, 0.6);
  corr([L - 10, top + 28], [R + 10, top + 30]);
}

// ══ ตะกร้านอน + ผ้าห่มลายอุ้งเท้า ══ (รอบ 7: ลายสานโค้งตามตัวตะกร้า · ขอบเปียเกลียวจริง · เบาะนุ่มข้างใน · ผ้าห่มพาดขอบห้อยเป็นจีบ ชายระบาย)
function basket(c, front) {
  const { x, lip } = S.basket, rx = 222, ry = 56, base = 992;
  const rim = (a, d = 0) => [x + Math.cos(a) * (rx - 8 + d), lip + Math.sin(a) * (ry - 4 + d * 0.25)];
  const braid = (a0, a1) => {   // เปียสามเกลียว: ข้อละสองชั้น เงา-แสง
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#C28A5C'; c.lineWidth = 30; c.beginPath(); c.ellipse(x, lip + 2, rx - 8, ry - 4, 0, a0, a1); c.stroke();
    const n = Math.round(Math.abs(a1 - a0) * 13);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n), [px, py] = rim(a), t = Math.atan2(Math.cos(a) * (ry - 4), -Math.sin(a) * (rx - 8)) + 0.75;
      c.save(); c.translate(px, py); c.rotate(t); const gr = c.createLinearGradient(0, -8, 0, 8); gr.addColorStop(0, '#FBDDB2'); gr.addColorStop(1, '#D9A06C'); c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, 15, 8.5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-3, -3, 7, 2.6, 0, 0, TAU); c.fill(); c.restore(); }
    c.restore();
  };
  if (!front) {
    drop(c, x + 10, base + 6, 290, 26, 0.34);
    const inner = el(x, lip, rx - 22, ry - 14);
    c.save(); c.fillStyle = vgrad(c, lip - ry, lip + ry, [[0, '#9C6A4E'], [1, '#D9A37A']]); c.fill(inner); c.clip(inner);
    for (let i = -10; i <= 10; i++) { c.strokeStyle = 'rgba(255,230,190,.22)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + i * 22, lip - ry); c.lineTo(x + i * 22 + 8, lip + ry); c.stroke(); }
    soft(c, 10, 0.6, '#5E3424', (g) => { g.lineWidth = 22; g.beginPath(); g.ellipse(x, lip - 6, rx - 18, ry - 8, 0, Math.PI, TAU); g.stroke(); });
    vol(c, el(x, lip + 18, rx - 40, ry - 16), [x - rx + 40, lip - 22, (rx - 40) * 2, (ry - 16) * 2], '#E3D4F8', { b: 8, hi: 0.5 });   // เบาะนุ่ม
    for (const dx of [-90, 0, 90]) { c.fillStyle = 'rgba(150,110,200,.35)'; c.beginPath(); c.arc(x + dx, lip + 18, 4, 0, TAU); c.fill(); }
    c.restore();
    braid(Math.PI, TAU);
  }
  const bodyP = P((p) => { p.moveTo(x - rx, lip); p.bezierCurveTo(x - rx + 4, lip + 110, x - rx + 40, base, x - 120, base); p.lineTo(x + 120, base); p.bezierCurveTo(x + rx - 40, base, x + rx - 4, lip + 110, x + rx, lip); p.ellipse(x, lip, rx, ry, 0, 0, Math.PI, false); p.closePath(); });
  vol(c, bodyP, [x - rx, lip, rx * 2, base - lip], '#E9B886', { b: 12, dark: '#A0663E', lo: 0.32 });
  c.save(); c.clip(bodyP);
  // ลายสาน: เส้นยืนตั้ง + เส้นสานนอนขึ้นลงสลับ ระยะห่างบีบตามความโค้ง (มุม θ รอบตัวตะกร้า)
  const W = (y) => { const k = (y - lip) / (base - lip); return rx - 6 - k * k * 90; };
  for (let j = 0; j < 7; j++) { const y = lip + 34 + j * 22, w = W(y);
    for (let i = -12; i <= 12; i++) { const th = (i + (j % 2) * 0.5) / 12 * (Math.PI / 2) * 0.98, px = x + Math.sin(th) * w, cw = 15 * Math.cos(th) + 2;
      const gr = c.createLinearGradient(0, y - 9, 0, y + 9); gr.addColorStop(0, '#FBDCB0'); gr.addColorStop(1, '#C98F5E'); c.fillStyle = gr; c.beginPath(); c.ellipse(px, y + Math.cos(th) * 4, cw, 8.5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(px - cw * 0.2, y - 3 + Math.cos(th) * 4, cw * 0.5, 2.4, 0, 0, TAU); c.fill(); } }
  soft(c, 22, 0.42, '#7E4A2E', (g) => { g.beginPath(); g.ellipse(x + 190, lip + 90, 44, 110, 0, 0, TAU); g.fill(); });
  soft(c, 22, 0.35, WHITE, (g) => { g.beginPath(); g.ellipse(x - 150, lip + 70, 30, 70, 0.2, 0, TAU); g.fill(); });
  c.restore();
  braid(0, Math.PI);
  // ผ้าห่มพาดขอบหน้าขวา: บนตามขอบเปีย ห้อยลงเป็นจีบ ชายระบายขาว
  const top = []; for (let i = 0; i <= 12; i++) top.push(rim(0.04 + (1.42 - 0.04) * (i / 12), 6));
  const [lx, ly] = top[12], [qx, qy] = top[0];
  const hem = (t) => [lx - 14 + (qx + 20 - (lx - 14)) * t, ly + 74 - 40 * t + Math.sin(t * Math.PI * 3) * 9];
  const bl = P((p) => { p.moveTo(qx + 6, qy - 10); top.forEach(([px, py]) => p.lineTo(px, py - 10)); p.quadraticCurveTo(lx - 16, ly + 60, ...hem(0)); for (let i = 1; i <= 24; i++) p.lineTo(...hem(i / 24)); p.quadraticCurveTo(qx + 26, qy + 50, qx + 6, qy - 10); p.closePath(); });
  vol(c, bl, [lx - 20, qy - 20, qx - lx + 50, ly + 150 - qy], '#FFC6D9', { b: 10, hi: 0.6 });
  c.save(); c.clip(bl);
  for (const t of [0.18, 0.5, 0.82]) { const [hx, hy] = hem(t); soft(c, 8, 0.32, '#C25A90', (g) => { g.lineWidth = 12; g.beginPath(); g.moveTo(hx + 6, ly - 10); g.quadraticCurveTo(hx, hy - 50, hx, hy); g.stroke(); }); soft(c, 8, 0.55, WHITE, (g) => { g.lineWidth = 9; g.beginPath(); g.moveTo(hx + 26, ly - 14); g.quadraticCurveTo(hx + 22, hy - 50, hx + 22, hy); g.stroke(); }); }
  for (const [t, dy, r] of [[0.1, 30, 0.2], [0.34, 40, -0.25], [0.58, 22, 0.15], [0.8, 14, 0.3], [0.22, 64, -0.1], [0.48, 58, 0.25]]) { const [hx] = hem(t); paw(c, hx, ly + dy - 10 - t * 26, 1.5, WHITE, 0.9, r); }
  c.restore();
  c.save(); c.lineCap = 'round'; c.strokeStyle = WHITE; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 24; i++) { const [hx, hy] = hem(i / 24); i ? c.lineTo(hx, hy - 2) : c.moveTo(hx, hy - 2); } c.stroke();
  for (let i = 0; i <= 16; i++) { const [hx, hy] = hem(i / 16); c.fillStyle = WHITE; c.beginPath(); c.arc(hx, hy + 2, 6.5, 0, Math.PI); c.fill(); } c.restore();
}

// ══ อุโมงค์ลายจุด ══ (รอบ 7: ลอนสปริงห่างเท่ากัน · ลายจุดเรียงตามผิวโค้ง หดตามมุมมอง · ปลายอีกด้านเห็นขอบปาก)
function tunnel(c, front) {
  const { cx, cy, rx, ry } = S.tunnel.clip.ellipse, ex = cx + 290, ey = cy - 30, base = S.tunnel.lip;
  const midY = (k) => cy + (ey - cy) * k, hh = (k) => ry + 12 - 18 * k;
  const body = P((p) => { p.moveTo(cx, cy - ry - 14); p.bezierCurveTo(cx + 120, cy - ry - 30, ex - 40, ey - ry - 6, ex, ey - ry + 6); p.ellipse(ex, ey, 62, ry - 6, 0, -Math.PI / 2, Math.PI / 2); p.bezierCurveTo(ex - 40, base + 4, cx + 120, base + 10, cx, base + 6); p.closePath(); });
  if (!front) drop(c, cx + 150, base + 8, 270, 22, 0.32);
  vol(c, body, [cx, ey - ry - 30, ex - cx + 66, base - ey + ry + 40], '#D3B3F1', { b: 16, dark: '#7C55B8', lo: 0.32 });
  c.save(); c.clip(body);
  // ลายจุดขาว: แถวตามความยาว k · รอบตัว v (ด้านหน้าครึ่งเดียว) · จุดแคบลงตรงขอบบน-ล่าง
  for (let a = 0; a < 6; a++) { const k = 0.13 + a * 0.15, sx = cx + (ex - cx) * k;
    for (let b = -2; b <= 2; b++) { const v = (b + (a % 2 ? 0.5 : 0)) / 2.7; if (Math.abs(v) > 0.88) continue; const fz = Math.sqrt(1 - v * v), r = 19 - 6 * k;
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(sx + 34 * fz * (1 - k * 0.4), midY(k) + v * hh(k), r * 0.62 * fz + 2, r, 0, 0, TAU); c.fill(); } }
  // ลอนสปริง: เงาเข้ม + แสงขาว ห่างเท่ากัน
  for (let i = 0; i < 6; i++) { const k = 0.055 + i * 0.15, x = cx + (ex - cx) * k, h = hh(k);
    soft(c, 5, 0.3, '#6E46AA', (g) => { g.lineWidth = 8; g.beginPath(); g.ellipse(x, midY(k), 38 - 10 * k, h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); });
    soft(c, 4, 0.55, WHITE, (g) => { g.lineWidth = 5; g.beginPath(); g.ellipse(x - 10, midY(k), 38 - 10 * k, h, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }); }
  soft(c, 26, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(cx + 150, cy - ry + 22, 130, 20, -0.08, 0, TAU); g.fill(); });
  soft(c, 24, 0.3, '#5E3A98', (g) => { g.beginPath(); g.ellipse(cx + 150, base - 10, 150, 22, -0.05, 0, TAU); g.fill(); });
  c.restore();
  // ปลายอีกด้าน: ขอบห่วง
  c.save(); c.strokeStyle = '#A884DE'; c.lineWidth = 12; c.beginPath(); c.ellipse(ex - 2, ey, 58, ry - 8, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 4; c.beginPath(); c.ellipse(ex - 6, ey, 56, ry - 10, 0, -Math.PI / 2, -0.4); c.stroke(); c.restore();
  const hole = holePath(S.tunnel);
  if (!front) {
    c.save(); c.fillStyle = '#4E2E78'; c.fill(hole); c.clip(hole);
    const g = c.createRadialGradient(cx + 34, cy - 10, 10, cx, cy, rx * 1.1); g.addColorStop(0, '#B897E2'); g.addColorStop(0.35, '#7F5BB4'); g.addColorStop(1, '#3E2266'); c.fillStyle = g; c.fill(hole);
    for (let i = 1; i <= 3; i++) { c.strokeStyle = `rgba(200,170,240,${0.22 - i * 0.05})`; c.lineWidth = 4; c.beginPath(); c.ellipse(cx + 12 * i, cy - 6 * i, rx - 24 * i, ry - 24 * i, 0, 0, TAU); c.stroke(); }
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
