// tools/play-art/park.js — สวนสนุกบนก้อนเมฆ ฟีล Dreamcore (ผู้ใช้ 18 ธ.ค. 2026 รอบ 4: "ลดก้อนเมฆลง ใส่ฟีลสวนสนุกบนก้อนเมฆ มีสไลเดอร์ข้างหลัง ฟีลเหมือน Dreamcore")
// ชั้นเดียว กว้าง W (2400) ต่อซ้ายขวาไม่มีรอย สูง PARK_H เทียบฟ้า 1060 (วางชิดขอบล่างจอ ระหว่างเมฆไกลกับทะเลเมฆกลาง — .pl-sky .park ใน play.css)
// เรียงซ้าย → ขวา: หอสไลเดอร์เกลียวลงสระ · ชิงช้าสวรรค์ · ซุ้มประตูแสงบนพื้นหมากรุกลอย + บันไดลอยขึ้นประตูบนฟ้า · สไลเดอร์ยาวลายลูกกวาดลงสระ · ม้าหมุนใต้รุ้ง
// ทุกชิ้นพาสเทลจาง มีหมอกฟ้าทับบาง ๆ + แสงฟุ้งรอบตัว ให้อยู่ไกล ๆ ไม่แย่งสายตาจากปุ่ม/การ์ดหน้าเวที · โคนตึกจมในก้อนเมฆ
import { THEMES } from '../level-bg/paint.js';

const K = THEMES.room.kit;
const { W, TAU, rng, rgba, mix, vgrad, glow, cloud, wrap, P, rr, el, vol, heart } = K;
export const PARK_H = 860;
const WHITE = '#FFFFFF';
const PINK = '#FFB3D6', LILAC = '#D2BCFF', MINT = '#A8ECD8', SKY = '#AEDAFF', BUTTER = '#FFE7A3', PEACH = '#FFC9B4';
const PC = ['#D3C0EE', '#E4D6F7', '#F3EBFB', '#FFF9FD', WHITE];   // เมฆฐานเกาะ
const soft = (c, px, a, col, fn) => { c.save(); c.filter = `blur(${px}px)`; c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = col; fn(c); c.restore(); };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

/** ประกายสี่แฉกเรือง */
function twinkle(c, x, y, r, a = 1, col = WHITE) {
  c.save(); c.globalAlpha *= a; glow(c, x, y, r * 2.4, col, 0.5); c.fillStyle = col; c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.15, y - r * 0.15, x + r, y); c.quadraticCurveTo(x + r * 0.15, y + r * 0.15, x, y + r);
  c.quadraticCurveTo(x - r * 0.15, y + r * 0.15, x - r, y); c.quadraticCurveTo(x - r * 0.15, y - r * 0.15, x, y - r); c.fill(); c.restore();
}
/** เกาะเมฆรองฐาน (ฐานที่ y) */
const island = (g, seed, w, y, a = 1) => cloud(g, rng(seed), 0, y, w, w * 0.26, PC, { alpha: a });
/** ท่อสไลเดอร์ตามเส้น p: ตัวท่อ + ลายลูกกวาด + เงาล่าง + แสงบน (แสง/เงาอยู่ในท่อ) */
function tube(g, p, col, w, { stripe = true, dark = '#C76AA6' } = {}) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.save(); g.filter = 'blur(7px)'; g.strokeStyle = rgba('#8A64B8', 0.2); g.lineWidth = w + 8; g.translate(6, 12); g.stroke(p); g.restore();
  g.strokeStyle = col; g.lineWidth = w; g.stroke(p);
  if (stripe) { g.setLineDash([w * 0.62, w * 0.8]); g.strokeStyle = rgba(WHITE, 0.72); g.stroke(p); g.setLineDash([]); }
  g.save(); g.translate(0, w * 0.28); g.strokeStyle = rgba(dark, 0.3); g.lineWidth = w * 0.2; g.stroke(p); g.restore();
  g.save(); g.translate(0, -w * 0.26); g.strokeStyle = rgba(WHITE, 0.7); g.lineWidth = w * 0.17; g.stroke(p); g.restore();
  g.restore();
}
/** สระน้ำวงรีบนเมฆ */
function pool(g, x, y, rx, ry) {
  vol(g, el(x, y, rx, ry), [x - rx, y - ry, rx * 2, ry * 2], '#FBF3FF', { b: 5, dark: '#B9A0E0', hi: 0.9 });
  g.save(); const w = el(x, y + 1, rx * 0.86, ry * 0.7); g.fillStyle = vgrad(g, y - ry, y + ry, [[0, '#C9F1FF'], [1, '#7FCDF2']]); g.fill(w); g.clip(w);
  g.strokeStyle = rgba(WHITE, 0.75); g.lineWidth = 2.4; for (const [dx, dy, s] of [[-0.35, -0.1, 0.3], [0.2, 0.15, 0.24], [0.4, -0.2, 0.16]]) { g.beginPath(); g.ellipse(x + dx * rx, y + dy * ry, rx * s, ry * s * 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.restore();
}

// ══ หอสไลเดอร์เกลียว ══ ท่อมิ้นต์วนรอบหอม่วง หลังคากรวยลายชมพูขาว ไหลลงสระ
function spiral(g, by) {
  const top = by - 400, R = 98, turns = 2.25, N = 200, pts = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = t * turns * TAU + 0.5; pts.push([Math.cos(a) * R, top + 34 + t * 300, Math.sin(a) > 0]); }
  const runs = (front) => { const out = []; let cur = null; for (let i = 0; i < pts.length; i++) { const [x, y, f] = pts[i]; if (f === front) { if (!cur) { cur = new Path2D(); const q = pts[Math.max(0, i - 1)]; cur.moveTo(q[0], q[1]); } cur.lineTo(x, y); } else if (cur) { cur.lineTo(x, y); out.push(cur); cur = null; } } if (cur) out.push(cur); return out; };
  for (const p of runs(false)) tube(g, p, mix(MINT, '#8FA8D8', 0.35), 26, { stripe: false, dark: '#5E78A8' });
  // ตัวหอ + ห่วงชมพู + หน้าต่างกลมแสงเหลือง
  const tw = rr(-34, top, 68, by - top + 20, 22);
  vol(g, tw, [-34, top, 68, by - top], '#E6D8FF', { b: 7, dark: '#9C82D6', hi: 0.8 });
  g.save(); g.clip(tw); for (let y = top + 60; y < by; y += 56) soft(g, 1.5, 0.75, PINK, (q) => q.fill(rr(-40, y, 80, 12, 6))); g.restore();
  for (const y of [top + 110, top + 230]) { glow(g, 0, y, 26, BUTTER, 0.6); vol(g, el(0, y, 11, 11), [-11, y - 11, 22, 22], '#FFF3C8', { b: 3, dark: '#F0B860', hi: 0.9 }); }
  // หลังคากรวยลายทาง + ระบายหยัก + หัวใจยอด
  const roof = P((p) => { p.moveTo(-64, top + 8); p.quadraticCurveTo(-24, top - 40, 0, top - 122); p.quadraticCurveTo(24, top - 40, 64, top + 8); p.closePath(); });
  g.save(); g.clip(roof); for (let i = -6; i <= 6; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#FFA6CF'; g.beginPath(); g.moveTo(0, top - 124); g.lineTo(i * 22 - 11, top + 10); g.lineTo(i * 22 + 11, top + 10); g.closePath(); g.fill(); }
  g.fillStyle = vgrad(g, top - 120, top + 10, [[0, rgba(WHITE, 0.3)], [1, rgba('#C06FA8', 0.22)]]); g.fill(roof); g.restore();
  for (let i = 0; i < 8; i++) { const x = -56 + i * 16; vol(g, el(x, top + 10, 9, 8), [x - 9, top + 2, 18, 16], i % 2 ? '#FFFFFF' : '#FFA6CF', { b: 2, hi: 0.8 }); }
  vol(g, heart(0, top - 132, 12), [-18, top - 145, 36, 24], '#FF8CC0', { b: 3, dark: '#D0508C', hi: 0.9 });
  for (const p of runs(true)) tube(g, p, MINT, 26, { stripe: false, dark: '#3FA48A' });
  const e = pts[pts.length - 1];
  tube(g, P((p) => { p.moveTo(e[0], e[1]); p.quadraticCurveTo(e[0] + 60, e[1] + 24, 140, by - 4); }), MINT, 26, { stripe: false, dark: '#3FA48A' });
}

// ══ ชิงช้าสวรรค์ ══
function ferris(g, by) {
  const cy = by - 300, R = 214, cols = [PINK, MINT, BUTTER, LILAC, SKY, PEACH];
  g.save(); g.lineCap = 'round';
  for (const sg of [-1, 1]) { g.strokeStyle = '#EADFFA'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, cy); g.lineTo(sg * 132, by + 10); g.stroke(); g.strokeStyle = rgba(WHITE, 0.7); g.lineWidth = 5; g.beginPath(); g.moveTo(-sg * 3, cy); g.lineTo(sg * 132 - sg * 6, by + 10); g.stroke(); }
  g.strokeStyle = rgba(WHITE, 0.92); g.lineWidth = 3.6; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
  g.lineWidth = 13; g.strokeStyle = '#FFB9DA'; g.beginPath(); g.arc(0, cy, R, 0, TAU); g.stroke();
  g.lineWidth = 4; g.strokeStyle = rgba(WHITE, 0.85); g.beginPath(); g.arc(0, cy, R - 2, Math.PI * 1.05, Math.PI * 1.7); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#F4E8FF'; g.beginPath(); g.arc(0, cy, R - 26, 0, TAU); g.stroke();
  g.restore();
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, x = Math.cos(a) * R, y = cy + Math.sin(a) * R; glow(g, x, y, 12, '#FFF6C8', 0.7); g.fillStyle = '#FFFBEA'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); }
  vol(g, el(0, cy, 26, 26), [-26, cy - 26, 52, 52], BUTTER, { b: 5, dark: '#E5A550', hi: 0.9 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.26, x = Math.cos(a) * R, y = cy + Math.sin(a) * R, col = cols[i % cols.length];
    g.strokeStyle = '#F7EEFF'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 14); g.stroke();
    const cab = rr(x - 22, y + 14, 44, 36, 13);
    vol(g, cab, [x - 22, y + 14, 44, 36], col, { b: 4, hi: 0.85 });
    g.save(); g.clip(cab); g.fillStyle = rgba(WHITE, 0.75); g.fill(rr(x - 14, y + 22, 28, 12, 5)); g.restore();
    vol(g, el(x, y + 15, 25, 8), [x - 25, y + 7, 50, 16], '#FFFFFF', { b: 2.5, dark: '#C8B0EE', hi: 0.9 });
  }
}

// ══ ซุ้มประตูแสงบนพื้นหมากรุกลอย + บันไดลอยขึ้นประตูบนฟ้า (Dreamcore) ══
function dreamDoor(g, by) {
  const py = by - 96;
  // ท้องแผ่นพื้น + ผิวลายหมากรุกในมุมเอียง
  vol(g, el(0, py + 16, 172, 42), [-172, py - 26, 344, 84], '#E3D2FA', { b: 6, dark: '#9C80D0', hi: 0.6 });
  const top = el(0, py, 172, 40);
  g.save(); g.clip(top); g.fillStyle = '#FFFFFF'; g.fill(top);
  for (let u = -9; u <= 9; u++) for (let v = -9; v <= 9; v++) { if ((u + v) & 1) continue; const cx = (u - v) * 26, cy = py + (u + v) * 9; g.fillStyle = '#FFC2DF'; g.beginPath(); g.moveTo(cx, cy - 9); g.lineTo(cx + 26, cy); g.lineTo(cx, cy + 9); g.lineTo(cx - 26, cy); g.closePath(); g.fill(); }
  g.fillStyle = vgrad(g, py - 40, py + 40, [[0, rgba(WHITE, 0.35)], [1, rgba('#B894E0', 0.25)]]); g.fill(top); g.restore();
  // ซุ้มประตูโค้ง แสงข้างในไล่เหลือง → ชมพู
  const ax = -40, aw = 74, ah = 190, inW = 48;
  const inside = P((p) => { p.moveTo(ax - inW, py - 4); p.lineTo(ax - inW, py - ah); p.arc(ax, py - ah, inW, Math.PI, 0); p.lineTo(ax + inW, py - 4); p.closePath(); });
  g.save(); g.fillStyle = vgrad(g, py - ah - inW, py, [[0, '#FFF4D0'], [0.5, '#FFD9EC'], [1, '#FFC0DE']]); g.fill(inside); g.restore();
  glow(g, ax, py - ah * 0.55, 150, '#FFF1C8', 0.55);
  const arch = P((p) => { p.moveTo(ax - aw, py); p.lineTo(ax - aw, py - ah); p.arc(ax, py - ah, aw, Math.PI, 0); p.lineTo(ax + aw, py); p.lineTo(ax + inW, py); p.lineTo(ax + inW, py - ah); p.arc(ax, py - ah, inW, 0, Math.PI, true); p.lineTo(ax - inW, py); p.closePath(); });
  vol(g, arch, [ax - aw, py - ah - aw, aw * 2, ah + aw], '#FFFFFF', { b: 6, dark: '#B79CE6', hi: 0.6, lo: 0.5 });
  // บันไดลอยไต่ขึ้นขวา
  let sx = 70, sy = py - 30;
  for (let i = 0; i < 7; i++) {
    vol(g, rr(sx, sy + 8, 50, 14, 4), [sx, sy + 8, 50, 14], '#DCCBF8', { b: 3, dark: '#9C80D0', hi: 0.5 });
    vol(g, rr(sx, sy, 50, 12, 5), [sx, sy, 50, 12], '#FFFFFF', { b: 3, dark: '#C9B4F0', hi: 0.8 });
    sx += 28; sy -= 36;
  }
  // ประตูชมพูบนฟ้า เปิดแง้ม แสงลอดออกมา
  const dx = sx + 4, dy = sy + 10;
  glow(g, dx + 30, dy - 60, 120, '#FFF0C8', 0.6);
  g.save(); g.fillStyle = vgrad(g, dy - 120, dy, [[0, '#FFF6D8'], [1, '#FFE0EF']]); g.fill(rr(dx, dy - 118, 62, 118, [30, 30, 3, 3])); g.restore();
  const door = P((p) => { p.moveTo(dx, dy - 88); p.quadraticCurveTo(dx, dy - 118, dx + 26, dy - 122); p.lineTo(dx + 26, dy - 4); p.lineTo(dx, dy); p.closePath(); });
  vol(g, door, [dx, dy - 122, 26, 122], '#FFA8CE', { b: 4, dark: '#D0609C', hi: 0.8 });
  vol(g, heart(dx + 13, dy - 80, 5), [dx + 5, dy - 86, 16, 11], '#FFF4C8', { b: 1.5, hi: 0.9 });
  const frame = rr(dx - 4, dy - 122, 70, 124, [34, 34, 3, 3]);
  g.save(); g.lineWidth = 9; g.strokeStyle = rgba('#B79CE6', 0.45); g.translate(2, 3); g.stroke(frame); g.restore();
  g.save(); g.lineWidth = 8; g.strokeStyle = '#FFFFFF'; g.stroke(frame); g.restore();
}

// ══ สไลเดอร์ยาวลายลูกกวาด ══ หอขาวหลังคาลายทาง → ท่อชมพูคดเคี้ยวลงสระ
function bigSlide(g, by) {
  const tx = -250, top = by - 470;
  g.save(); g.lineCap = 'round';
  for (const sg of [-1, 1]) { g.strokeStyle = '#EFE4FF'; g.lineWidth = 12; g.beginPath(); g.moveTo(tx + sg * 30, top + 10); g.lineTo(tx + sg * 40, by + 10); g.stroke(); }
  g.strokeStyle = rgba(WHITE, 0.9); g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 6; i++) { const y = top + 40 + i * 70; g.moveTo(tx - 31 - i * 1.4, y); g.lineTo(tx + 31 + i * 1.4, y + 70); } g.stroke();
  g.restore();
  vol(g, rr(tx - 58, top - 6, 116, 20, 10), [tx - 58, top - 6, 116, 20], '#FFFFFF', { b: 4, dark: '#B79CE6', hi: 0.8 });
  for (const sg of [-1, 1]) { g.fillStyle = '#F2E8FF'; g.fillRect(tx + sg * 46 - 3, top - 64, 6, 60); }
  const can = P((p) => { p.moveTo(tx - 64, top - 58); p.quadraticCurveTo(tx - 20, top - 92, tx, top - 120); p.quadraticCurveTo(tx + 20, top - 92, tx + 64, top - 58); p.closePath(); });
  g.save(); g.clip(can); for (let i = -5; i <= 5; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#B9E4FF'; g.beginPath(); g.moveTo(tx, top - 122); g.lineTo(tx + i * 24 - 12, top - 56); g.lineTo(tx + i * 24 + 12, top - 56); g.closePath(); g.fill(); } g.restore();
  for (let i = 0; i < 8; i++) { const x = tx - 56 + i * 16; vol(g, el(x, top - 57, 9, 8), [x - 9, top - 65, 18, 16], i % 2 ? '#FFFFFF' : '#B9E4FF', { b: 2, hi: 0.8 }); }
  const path = P((p) => { p.moveTo(tx + 40, top + 4); p.bezierCurveTo(tx + 200, top - 6, tx + 130, top + 180, tx + 255, top + 200); p.bezierCurveTo(tx + 380, top + 220, tx + 340, top + 392, tx + 486, by + 4); });
  tube(g, path, '#FF9FCC', 36);
}

// ══ ม้าหมุนใต้รุ้ง ══
function horse(g, x, y, col, face) {
  vol(g, el(x, y, 25, 13), [x - 25, y - 13, 50, 26], col, { b: 3, hi: 0.85 });
  vol(g, P((p) => { p.moveTo(x + face * 12, y - 6); p.quadraticCurveTo(x + face * 22, y - 22, x + face * 28, y - 26); p.lineTo(x + face * 36, y - 18); p.quadraticCurveTo(x + face * 26, y - 10, x + face * 22, y); p.closePath(); }), [x - 40, y - 28, 80, 30], col, { b: 2.5, hi: 0.85 });
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x + face * 18, y - 20, 4, 8, face * 0.6, 0, TAU); g.fill();
  g.strokeStyle = mix(col, '#9C70C8', 0.4); g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 12, y + 10); g.lineTo(x - 18, y + 24); g.moveTo(x + 12, y + 10); g.lineTo(x + 18, y + 22); g.stroke();
}
function carousel(g, by) {
  const base = by - 70, cTop = base - 170;
  const cols = ['#FFB3D6', '#FFCFAE', '#FFEFA8', '#BFF0D4', '#B7DCFF', '#D5C2FF'];
  g.save(); g.filter = 'blur(1.5px)'; g.lineWidth = 20; for (let i = 0; i < cols.length; i++) { g.strokeStyle = rgba(cols[i], 0.62); g.beginPath(); g.arc(0, base + 30, 246 - i * 19, Math.PI, TAU); g.stroke(); } g.restore();
  glow(g, 0, base - 80, 170, '#FFF2C8', 0.55);
  vol(g, el(0, base, 168, 30), [-168, base - 30, 336, 60], '#FBF1FF', { b: 6, dark: '#B79CE6', hi: 0.8 });
  for (const [px, h, col] of [[-112, 2, LILAC], [-56, 22, MINT], [0, 6, PEACH], [56, 24, SKY], [112, 8, PINK]]) {
    g.fillStyle = '#FFE6A8'; g.fillRect(px - 3, cTop, 6, base - cTop); g.fillStyle = rgba(WHITE, 0.7); g.fillRect(px - 2, cTop, 2, base - cTop);
    horse(g, px, base - 62 - h, col, px > 0 ? -1 : 1);
  }
  const dome = P((p) => { p.moveTo(-176, cTop + 4); p.quadraticCurveTo(-120, cTop - 74, 0, cTop - 114); p.quadraticCurveTo(120, cTop - 74, 176, cTop + 4); p.closePath(); });
  g.save(); g.clip(dome); for (let i = -8; i <= 8; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#FFA6CF'; g.beginPath(); g.moveTo(0, cTop - 118); g.lineTo(i * 24 - 12, cTop + 8); g.lineTo(i * 24 + 12, cTop + 8); g.closePath(); g.fill(); }
  g.fillStyle = vgrad(g, cTop - 114, cTop + 6, [[0, rgba(WHITE, 0.35)], [1, rgba('#C06FA8', 0.2)]]); g.fill(dome); g.restore();
  for (let i = 0; i < 11; i++) { const x = -165 + i * 33; vol(g, P((p) => { p.moveTo(x - 16.5, cTop + 2); p.arc(x, cTop + 2, 16.5, 0, Math.PI); p.closePath(); }), [x - 17, cTop, 34, 19], i % 2 ? '#FFFFFF' : '#FFA6CF', { b: 2.5, hi: 0.8 }); }
  g.fillStyle = '#FFE6A8'; g.fillRect(-2, cTop - 150, 4, 40);
  vol(g, el(0, cTop - 116, 10, 10), [-10, cTop - 126, 20, 20], BUTTER, { b: 2.5, dark: '#E5A550', hi: 0.9 });
  vol(g, P((p) => { p.moveTo(2, cTop - 150); p.lineTo(40, cTop - 140); p.lineTo(2, cTop - 128); p.closePath(); }), [2, cTop - 150, 38, 22], '#FF9CC8', { b: 2, hi: 0.8 });
}

// ══ ลูกโป่งพวง ══
function balloons(g, x, y, n, seed) {
  const r = rng(seed), cols = ['#FFB3D6', '#BFEFD8', '#FFE9A6', '#CDB9FF', '#B5DDFF', '#FFC9B4'], tie = [x + 6, y + 130];
  const bs = []; for (let i = 0; i < n; i++) bs.push([x + (r() - 0.5) * 80, y + (r() - 0.5) * 46, cols[Math.floor(r() * cols.length)]]);
  g.save(); g.strokeStyle = rgba(WHITE, 0.8); g.lineWidth = 1.6; for (const [bx, byy] of bs) { g.beginPath(); g.moveTo(bx, byy + 28); g.quadraticCurveTo(bx + 8, byy + 70, tie[0], tie[1]); g.stroke(); } g.restore();
  bs.sort((a, b) => a[1] - b[1]);
  for (const [bx, byy, col] of bs) {
    const b = el(bx, byy, 21, 26);
    vol(g, b, [bx - 21, byy - 26, 42, 52], col, { b: 4, hi: 0.85 });
    g.fillStyle = mix(col, '#B07CC8', 0.25); g.beginPath(); g.moveTo(bx - 4, byy + 30); g.lineTo(bx + 4, byy + 30); g.lineTo(bx, byy + 25); g.fill();
    g.save(); g.clip(b); soft(g, 1.5, 0.85, WHITE, (q) => { q.beginPath(); q.ellipse(bx - 8, byy - 10, 5, 8, -0.4, 0, TAU); q.fill(); }); g.restore();
  }
}

export function park() {
  const H = PARK_H, [cv, c] = cvs(W, H);
  // ── ชิ้นหลัก (ฐานที่ by · จมในเกาะเมฆ) ──
  wrap(c, 200, 330, (g) => { spiral(g, 640); island(g, 11, 460, 680); pool(g, 150, 640, 98, 22); });
  wrap(c, 640, 300, (g) => { ferris(g, 660); island(g, 23, 520, 700); });
  wrap(c, 1010, 420, (g) => { dreamDoor(g, 610); island(g, 37, 260, 700, 0.9); });
  wrap(c, 1700, 420, (g) => { bigSlide(g, 650); g.save(); g.translate(-250, 0); island(g, 41, 300, 700); g.restore(); g.save(); g.translate(250, 0); island(g, 43, 360, 712); g.restore(); pool(g, 250, 660, 100, 24); });
  wrap(c, 2240, 330, (g) => { carousel(g, 650); island(g, 57, 440, 700); });
  // ── ลูกโป่ง + หัวใจลอย ──
  for (const [x, y, n, s] of [[420, 250, 3, 3], [880, 170, 4, 7], [1560, 120, 3, 9], [2010, 240, 4, 13], [2380, 150, 3, 17]]) wrap(c, x, 80, (g) => balloons(g, 0, y, n, s));
  // ── หมอกฟ้าทับบาง ๆ ให้อยู่ไกล + แสงฟุ้งขาวรอบตัว (ฝันนุ่ม) ──
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = vgrad(c, 0, H, [[0, rgba('#F6EEFC', 0.3)], [0.7, rgba('#F6EEFC', 0.22)], [1, rgba('#FFFFFF', 0.4)]]); c.fillRect(0, 0, W, H); c.restore();
  const [hb, h] = cvs(W, H); h.filter = 'blur(14px)'; for (const dx of [-W, 0, W]) h.drawImage(cv, dx, 0); h.filter = 'none'; h.globalCompositeOperation = 'source-in'; h.fillStyle = '#FFF8FE'; h.fillRect(0, 0, W, H);
  c.save(); c.globalCompositeOperation = 'destination-over'; c.globalAlpha = 0.7; c.drawImage(hb, 0, 0); c.restore();
  // ── ประกายลอยทั่วสวน ──
  const s = rng(77); for (let i = 0; i < 26; i++) { const x = s() * W, y = 60 + s() * 560, r = 4 + s() * 8; wrap(c, x, 30, (g) => twinkle(g, 0, y, r, 0.85, ['#FFFFFF', '#FFF1B0', '#FFD3EA'][i % 3])); }
  return cv;
}
